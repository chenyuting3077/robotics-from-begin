"""Looks up English terms on NAER (樂詞網) and prints the Taiwanese translations by field. Usage: python3 scripts/naer.py "covariance" "inverse matrix" ..."""
import html
import re
import subprocess
import sys
import tempfile
import urllib.parse
from pathlib import Path

tmp = Path(tempfile.mkdtemp())
jar, page = tmp / 'jar', tmp / 'page.html'


def fetch(url, to='/dev/null'):
    subprocess.run(['curl', '-s', '-A', 'Mozilla/5.0', '-c', jar, '-b', jar, '-L', '-o', to, url], check=True)


# The search page answers only once the home page has set its session cookie.
fetch('https://terms.naer.edu.tw/')
for term in sys.argv[1:]:
    fetch('https://terms.naer.edu.tw/search/?' + urllib.parse.urlencode({
        'query_term': term, 'query_field': 'title', 'query_op': '', 'filter_bool': 'and', 'match_type': 'phrase'}), page)
    text = re.sub(r'<script.*?</script>|<style.*?</style>', '', page.read_text(encoding='utf-8', errors='ignore'), flags=re.S)
    lines = [l.strip() for l in html.unescape(re.sub(r'<[^>]+>', '\n', text)).split('\n') if l.strip()]
    words, hits = term.lower().split(), []
    for i in range(len(lines) - len(words) - 1):
        if [x.lower() for x in lines[i:i + len(words)]] == words:
            zh, field = lines[i + len(words)], lines[i + len(words) + 1]
            if re.search(r'[\u4e00-\u9fff]', zh) and '兩岸' not in field:
                hits.append(f'{zh}〔{field}〕')
    print(term, '→', '；'.join(hits[:8]) or '查無')
