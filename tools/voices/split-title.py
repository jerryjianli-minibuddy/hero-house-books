"""Splits a book's 01.mp3 (the giver's message, then the words of the title page) in two, since the title page is page 1 and the message lies beside the child's name (Dec 30).
01.mp3 becomes the title page, 01-note.mp3 the message. CUTS says in which second each recording is cut: always in the middle of a pause.
  python3 tools/voices/split-title.py            every book of the list that has no 01-note.mp3 yet
  python3 tools/voices/split-title.py goodnight  these books
After make.py has made a book's recordings again, look for the new pause (ffmpeg -af silencedetect), change the number here and run this."""
import os,subprocess,sys
CUTS={"a-pear":4.9,"all-did-it":4.5,"applause":3.18,"best-loser":3.12,"boring-day":3.15,"call-back":2.25,"cant-find-shoe":5.1,"carry":2.7,"clang":2.9,"disappear":3.9,"doctor-now":3.85,"eight-oh-one":3.3,"everybodys-nose":2.6,"except":5.6,"found-a-hand":4.8,"goat-reason":4.05,"goes-first":3.3,"good-dad":4.7,"goodnight":3.75,"illustrator":5.0,"just-a-minute":4.0,"kid-parade":2.6,"loudest-no":3.2,"needs-something":6.0,"nervous-food":3.55,"night-shift":4.5,"not-a-hat":3.35,"old-house":3.95,"oldest-quits":3.25,"one-of-each":3.9,"one-question":3.85,"one-second-ouch":3.45,"other-sock":4.95,"our-words":3.9,"same-age":3.65,"slowpoke":6.2,"starts-with-u":3.8,"stay-there":2.9,"step-over":3.35,"stork":3.25,"two-mints":3.85,"used-to-be-quiet":3.6,"very-old":5.1,"voted-to-keep":3.95,"wave":3.65,"you-asleep":3.1,"you-were-right":3.2,"youre-welcome":2.8}
# a title page without words of its own: the whole recording is the message
ONLY_NOTE=["heard-half","socks","crowd","museum","knock-knock","coming-this-way","do-it","but-why","who-took-six","true-kid"]
# message and title page run into each other: read together, on the message page
TOGETHER=["our-bed","nothing-to-see"]
V=os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../assets/voices")
for b in sys.argv[1:] or [*CUTS,*ONLY_NOTE,*TOGETHER]:
    a,n=f"{V}/{b}/01.mp3",f"{V}/{b}/01-note.mp3"
    if os.path.exists(n) and not sys.argv[1:]:continue
    if b not in CUTS:os.replace(a,n);continue
    c,t=CUTS[b],f"{V}/{b}/t.mp3"
    q=["-ac","1","-c:a","libmp3lame","-b:a","64k"]
    f=lambda *x:subprocess.run(["ffmpeg","-v","error","-y",*x],check=True)
    trim="silenceremove=start_periods=1:start_silence=0.12:start_threshold=-42dB"
    f("-i",a,"-to",str(c),"-af",f"areverse,{trim},areverse",*q,n)
    f("-ss",str(c),"-i",a,"-af",trim,*q,t)
    os.replace(t,a)
