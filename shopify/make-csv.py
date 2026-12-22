"""Build products.csv (Shopify product import) from products.json.
Run: python3 shopify/make-csv.py"""
import csv, json, os
H = os.path.dirname(os.path.abspath(__file__))
IMG = 'https://raw.githubusercontent.com/jerryjianli-minibuddy/hero-house-books/main/shopify/images/{}.jpg'
COLS = ['Title', 'URL handle', 'Description', 'Vendor', 'Product category', 'Type', 'Tags', 'Collection',
        'Published on online store', 'Status', 'SKU', 'Option1 name', 'Option1 value', 'Price', 'Compare-at price',
        'Charge tax', 'Inventory tracker', 'Inventory quantity', 'Continue selling when out of stock',
        'Weight value (grams)', 'Weight unit for display', 'Requires shipping', 'Fulfillment service',
        'Product image URL', 'Image position', 'Image alt text', 'Gift card', 'SEO title', 'SEO description']
rows = []
for p in json.load(open(os.path.join(H, 'products.json'))):
    i, h = p['input'], p['handle']
    coll = 'Calendars' if 'calendar' in i['tags'] else 'Books'
    for n, v in enumerate(i['variants']):
        o = v['optionValues'][0]
        r = dict.fromkeys(COLS, '')
        r.update({'URL handle': h, 'SKU': h.upper().replace('-', '')[:14] + '-' + str(n + 1),
                  'Option1 name': o['optionName'], 'Option1 value': o['name'], 'Price': v['price'],
                  'Charge tax': 'TRUE', 'Inventory tracker': '', 'Continue selling when out of stock': 'CONTINUE',
                  'Weight value (grams)': '500' if coll == 'Books' else '400', 'Weight unit for display': 'lb',
                  'Requires shipping': 'TRUE', 'Fulfillment service': 'manual'})
        if n == 0:
            r.update({'Title': i['title'], 'Description': i['descriptionHtml'], 'Vendor': i['vendor'],
                      'Type': i['productType'], 'Tags': ', '.join(i['tags']), 'Collection': coll,
                      'Published on online store': 'TRUE' if i['status'] == 'ACTIVE' else 'FALSE', 'Status': i['status'].capitalize(),
                      'Product image URL': IMG.format(h), 'Image position': '1', 'Image alt text': i['files'][0]['alt'],
                      'Gift card': 'FALSE', 'SEO title': i['seo']['title'], 'SEO description': i['seo']['description']})
        rows.append(r)
with open(os.path.join(H, 'products.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, COLS); w.writeheader(); w.writerows(rows)
print(len(rows), 'rows')
