#!/usr/bin/env python3
import calendar, collections, datetime as d, pathlib, re, sys, zoneinfo

FIRST, LAST = 1970, 2060
DAY = 86_400
DIGITS = [chr(c) for c in range(33, 127) if chr(c) not in '";']
COPY = DIGITS[-1]
ROOT = pathlib.Path(__file__).resolve().parent.parent / 'server/base'

def seconds(year, month=1, day=1):
    return (d.date(year, month, day) - d.date(1970, 1, 1)).days * DAY

def changes(name, first):
    zone = zoneinfo.ZoneInfo(name)
    ahead = lambda at: int((d.datetime(1970, 1, 1, tzinfo=d.timezone.utc) + d.timedelta(seconds=at)).astimezone(zone).utcoffset().total_seconds())
    at, end = seconds(first), seconds(LAST + 1)
    start = now = ahead(at)
    found = []
    while at < end:
        then = min(at + 5 * DAY, end)
        if ahead(then) != now:
            low, high = at, then
            while high - low > 1:
                middle = (low + high) // 2
                low, high = (middle, high) if ahead(middle) == now else (low, middle)
            if high < end:
                found.append((high, ahead(high)))
            now = ahead(then)
        at = then
    return start, tuple(found)

def ways(at, before):
    for back in (0, -1, 1):
        day = d.date(1970, 1, 1) + d.timedelta(days=at // DAY + back)
        into = at - seconds(day.year, day.month, day.day)
        if back and day != d.date(1970, 1, 1) + d.timedelta(days=(at + before) // DAY) and into != DAY:
            continue
        yield day.year, (day.month, day.day, 7, into)
        for since in range(max(1, day.day - 6), day.day + 1):
            yield day.year, (day.month, since, day.weekday(), into)

def lines(start, found):
    said, now = collections.defaultdict(dict), start
    for n, (at, ahead) in enumerate(found):
        for year, way in ways(at, now):
            said[(*way, ahead)].setdefault(year, n)
        now = ahead
    out, left = [], set(range(len(found)))
    while left:
        best = (0,)
        for order, (way, years) in enumerate(said.items()):
            run = []
            for year in sorted(year for year, n in years.items() if n in left):
                run = run + [year] if run and run[-1] == year - 1 else [year]
                best = max(best, (len(run), -order, run[0], run[-1], way))
        _, _, one, last, way = best
        out.append((one, last, way))
        left -= {said[way][year] for year in range(one, last + 1)}
    return sorted(out)

def table(first):
    names = sorted(zoneinfo.available_timezones())
    alike = collections.defaultdict(list)
    for name in names:
        alike[changes(name, first)].append(name)
    written = {key: lines(*key) for key in alike}
    areas = sorted({name.partition('/')[0] + '/' if '/' in name else '' for name in names})
    times = sorted({way[3] for all_ in written.values() for _, _, way in all_})
    aheads = sorted({way[4] for all_ in written.values() for _, _, way in all_} | {start for start, _ in alike})
    assert max(len(times), len(aheads), LAST - FIRST + 1) < len(DIGITS) and len(areas) <= 26

    def cell(line):
        one, last, (month, day, weekday, into, ahead) = line
        when = ((month - 1) * 31 + day - 1) * 8 + weekday
        return ''.join(DIGITS[n] for n in (one - FIRST, last - FIRST, *divmod(when, len(DIGITS)), times.index(into), aheads.index(ahead)))

    text, places = '\n', {}
    for (start, found), called in alike.items():
        for name in called:
            area, _, rest = name.rpartition('/') if name.count('/') < 2 else (name.partition('/')[0], '', name.partition('/')[2])
            text += chr(65 + areas.index(area + '/' if area else '')) + rest.lower() + ';'
        text += '=' + DIGITS[aheads.index(start)]
        cells, n = [cell(line) for line in written[start, found]], 0
        while n < len(cells):
            size, place = 0, 0
            for at in places.get(cells[n], []):
                more = 0
                while n + more < len(cells) and text[at + 6 * more : at + 6 * more + 6] == cells[n + more]:
                    more += 1
                size, place = max((size, place), (more, at))
            if size > 1:
                text += COPY + ''.join(DIGITS[k] for k in (place // 92**3, place // 92**2 % 92, place // 92 % 92, place % 92, size))
                n += size
            else:
                places.setdefault(cells[n], []).append(len(text))
                text += cells[n]
                n += 1
        text += '\n'
    return text, areas, times, aheads, alike

def total(alike):
    all_ = {name.lower(): key for key, called in alike.items() for name in called}
    out = 0
    for name in sorted(all_):
        start, found = all_[name]
        for n in [*name.encode(), start, *(n for one in found for n in one)]:
            out = (out * 1_099_511_628_211 + n) % 2**64
    return len(all_), sum(len(found) for _, found in all_.values()), out

if '--sizes' in sys.argv:
    for first in (1970, 1980, 1990, 2000, 2010, 2020):
        text, *_, alike = table(first)
        print(first, len(text), 'bytes', len(alike), 'zones that differ')
    sys.exit()

version = re.search(r'version (\w+)', pathlib.Path('/usr/share/zoneinfo/tzdata.zi').read_text()).group(1)
text, areas, times, aheads, alike = table(FIRST)
rows = lambda all_: ',\n'.join('    ' + ', '.join(f'{n:_}' for n in all_[at : at + 16]) for at in range(0, len(all_), 16))
(ROOT / 'zones.blood').write_text(f'''namespace scope

priv const ZONES: str = r"{text}"

priv const AREAS: [str; {len(areas)}] = [{', '.join(f'"{chr(65 + n)}{area.lower()}"' for n, area in enumerate(areas))}]

priv const TIMES: [i64; {len(times)}] = [
{rows(times)},
]

priv const AHEAD: [i64; {len(aheads)}] = [
{rows(aheads)},
]
''')
names, steps, sum_ = total(alike)
print(f'tzdata {version}: {names} names, {len(alike)} zones that differ, {steps} changes, {len(text)} bytes, sum {sum_}')
tests = ROOT / 'zone_tests.blood'
if tests.exists():
    tests.write_text(re.sub(r'(zones_come_to\(\) == )\(.*?\)', rf'\g<1>({names}, {steps}, {sum_})', tests.read_text()))
