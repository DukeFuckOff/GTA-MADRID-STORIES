"""Escribe version.json a partir del manifiesto y del APK recién compilado: python3 version.py "novedades" """
import hashlib, json, os, re, sys
d = os.path.dirname(os.path.abspath(__file__)); m = open(d + '/android/AndroidManifest.xml').read()
j = {'code': int(re.search('versionCode="([0-9]+)"', m).group(1)), 'v': re.search('versionName="([^"]+)"', m).group(1), 'n': sys.argv[1], 'sha': hashlib.sha256(open(d + '/PalOS-v8.apk', 'rb').read()).hexdigest()}
json.dump(j, open(d + '/version.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(j)
