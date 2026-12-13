"""Generate site data offline. Optionally reload annual MOPS filings."""
from pathlib import Path
import argparse
import json
import re
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1] / 'data'
CODES = dict(revenue='4000', cogs='5000', inventory='130X', prepayments='1410',
             currentAssets='11XX', currentLiabilities='21XX', totalAssets='1XXX',
             totalLiabilities='2XXX', arNet='1170', arRelated='1180',
             apTrade='2170', apRelated='2180', ocf='AAAA', capex='B02700')
URL = 'https://mopsov.twse.com.tw/server-java/t164sb01?step=1&CO_ID={}&SYEAR={}&SSEASON=4&REPORT_ID=C'


def export(name, obj):
    (ROOT / name).write_text(json.dumps(obj, indent=2, ensure_ascii=False, allow_nan=False)
                             + '\n', encoding='utf8')


def fetch(cache):
    rows = []
    for company in ('2317', '2382', '3231'):
        for year in range(2022, 2026):
            url = URL.format(company, year)
            if cache:
                html = (cache / f'{company}-{year}').read_bytes()
            else:
                html = subprocess.check_output(['curl', '-fsSL', '--max-time', '90', '--retry', '2', url])
                time.sleep(3)
            fields = {}
            for tr in re.findall('<tr.*?</tr>', html.decode('cp950', 'replace'), re.I | re.S):
                row = ' '.join(re.sub('<[^>]+>', '', tr).split())
                code = row.partition(' ')[0]
                if code in CODES.values():
                    # First number after bilingual captions is the current year.
                    amount = re.search(r'(?<!\S)\(?[\d,]+\)?(?=\s|$)', row[len(code):])[0]
                    if code in fields:
                        raise ValueError((url, code))
                    fields[code] = int(amount.replace(',', '').replace('(', '-').replace(')', ''))
            missing = set(CODES.values()) - fields.keys()
            expected = {'2317': set(), '2382': {'1180', '2180', '1410'}, '3231': {'1410'}}
            if missing != expected[company]:
                raise ValueError((url, missing))
            rows.append(dict(company=company, year=year, source=url,
                             **{k: fields.get(v) for k, v in CODES.items()}))
    return rows


def calculate(rows):
    notes = json.loads((ROOT/'notes.json').read_text('utf8'))
    result = []
    previous = {}
    for item in rows:
        r = item.copy()
        co = r['company']
        if co == '3231':
            note = notes['wistronPrepayments'][str(r['year'])]
            r['prepayments'] = note['royalties'] + note['other']
        if r['year'] == 2025:
            stock = notes['inventory2025'][co]
            assert sum(stock[k] for k in ('materials','wip','finished','transit')) - stock.get('allowance', 0) == r['inventory']
        r['ar'] = r['arNet'] + (r['arRelated'] or 0)
        r['ap'] = r['apTrade'] + (r['apRelated'] or 0)
        p = previous.get(co)
        previous[co] = r
        if r['year'] == 2022:
            continue
        assert p['year'] == r['year'] - 1
        revenue, cost, cl = r['revenue'], r['cogs'], r['currentLiabilities']
        ca, stock = r['currentAssets'], r['inventory']
        def days(key, flow):
            return 365 / (flow / ((p[key] + r[key]) / 2))
        dio, dso, dpo = days('inventory', cost), days('ar', revenue), days('ap', cost)
        result.append(dict(company=co, year=r['year'], revenue=revenue,
                           yoy=(revenue-p['revenue'])/p['revenue']*100,
                           grossMargin=1-cost/revenue, fcf=r['ocf']-abs(r['capex']),
                           current=ca/cl*100, quick=(ca-stock-(r['prepayments'] or 0))/cl*100,
                           dio=dio, dso=dso, dpo=dpo, ccc=dio+dso-dpo,
                           debt=r['totalLiabilities']/r['totalAssets']*100))
    assert len(result) == 9
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--fetch', action='store_true')
    mode.add_argument('--cache', type=Path)
    args = parser.parse_args()
    refresh = args.fetch or args.cache
    raw = fetch(args.cache) if refresh else json.loads((ROOT/'raw.json').read_text('utf8'))
    metrics = calculate(raw)
    if refresh:
        export('raw.json', raw)
    export('metrics.json', metrics)
