"""Sets Panchis up on an emulator, moves the clock to the time of the daily question and opens its notice."""
import os
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET

PACKAGE = 'io.github.cljuarez97.panchis'
os.makedirs('screens', exist_ok=True)


def adb(*args, check=True):
    return subprocess.run(['adb', *args], check=check, capture_output=True, text=True).stdout


def nodes():
    adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml', check=False)
    try:
        return list(ET.fromstring(adb('exec-out', 'cat', '/sdcard/ui.xml', check=False)).iter('node'))
    except ET.ParseError:
        return []


def label(node):
    return f"{node.get('text')} {node.get('content-desc')}"


def find(text, seconds=20, editable=False, exact=False):
    end = time.time() + seconds
    while time.time() < end:
        screen = nodes()
        frozen = next((n for n in screen if n.get('text') == 'Wait'), None)
        if frozen is not None:
            left, top, right, bottom = map(int, re.findall(r'\d+', frozen.get('bounds')))
            adb('shell', 'input', 'tap', str((left + right) // 2), str((top + bottom) // 2))
        for node in screen:
            matches = node.get('text') == text if exact else text in label(node)
            if matches and (not editable or node.get('class') == 'android.widget.EditText'):
                left, top, right, bottom = map(int, re.findall(r'\d+', node.get('bounds')))
                if bottom - top > 20:
                    return (left + right) // 2, (top + bottom) // 2
        time.sleep(1)
    return None


def shot(name):
    with open(f'screens/{name}.png', 'wb') as file:
        file.write(subprocess.run(['adb', 'exec-out', 'screencap', '-p'], check=True, capture_output=True).stdout)


def need(text, **options):
    point = find(text, **options)
    if not point:
        shot('fallo')
        sys.exit(f'No aparece: {text}. En pantalla: {[label(n) for n in nodes() if label(n).strip()]}')
    return point


def tap(text, **options):
    x, y = need(text, **options)
    adb('shell', 'input', 'tap', str(x), str(y))
    time.sleep(1)


def reach(text, **options):
    for _ in range(8):
        if find(text, seconds=2, **options):
            return
        adb('shell', 'input', 'swipe', '500', '1500', '500', '900', '400')
    need(text, **options)


def hide_keyboard():
    if 'mInputShown=true' in adb('shell', 'dumpsys', 'input_method'):
        adb('shell', 'input', 'keyevent', 'BACK')
        time.sleep(1.5)


def fill(name, value):
    reach(name, editable=True)
    tap(name, editable=True)
    adb('shell', 'input', 'text', value)
    hide_keyboard()


adb('root')
time.sleep(3)
adb('wait-for-device')
# A slow launcher can freeze on the test machine and cover the app with its own dialog.
adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
adb('shell', 'settings', 'put', 'global', 'auto_time', '0')
time.sleep(20)
adb('shell', 'date', '123016002026.00')
adb('install', sys.argv[1])
adb('shell', 'monkey', '-p', PACKAGE, '-c', 'android.intent.category.LAUNCHER', '1')
need('Preparar Panchis', seconds=90)
shot('1-inicio')
fill('Nombre de la persona a la que cuidas', 'Rosa')
fill('Tu nombre', 'Ana')
fill('Tu teléfono', '55000000')
fill('PIN de 4 cifras', '1234')
shot('1b-datos')
reach('Guardar y empezar')
tap('Guardar y empezar')
tap('Allow', seconds=30, exact=True)
need('Buenas tardes, Rosa')
shot('2-pantalla')
time.sleep(5)
alarms = adb('shell', 'dumpsys', 'alarm')
assert PACKAGE in alarms, 'No hay ninguna alarma programada'

# The app is closed, as it will be most days.
adb('shell', 'input', 'keyevent', 'HOME')
adb('shell', 'am', 'kill', PACKAGE)
adb('shell', 'date', '123018592026.50')
for _ in range(40):
    if 'Su recuerdo de hoy' in adb('shell', 'dumpsys', 'notification', '--noredact'):
        break
    time.sleep(5)
else:
    print(adb('shell', 'dumpsys', 'alarm')[:6000])
    sys.exit('El aviso no llegó en 200 segundos')
print('Aviso recibido a las', adb('shell', 'date', '+%H:%M:%S').strip())
adb('shell', 'cmd', 'statusbar', 'expand-notifications')
time.sleep(2)
shot('3-aviso')
tap('Su recuerdo de hoy')
need('Guardar', seconds=60)
shot('4-pregunta')
tap('Guardar', exact=True)
reach('Con unas pocas palabras')
box = next(n for n in nodes() if n.get('class') == 'android.widget.EditText')
left, top, right, bottom = map(int, re.findall(r'\d+', box.get('bounds')))
adb('shell', 'input', 'tap', str((left + right) // 2), str((top + bottom) // 2))
adb('shell', 'input', 'text', 'Fui%sal%smercado')
time.sleep(2)
shot('5-teclado')
assert 'mInputShown=true' in adb('shell', 'dumpsys', 'input_method'), 'El teclado no está abierto'
tap('Guardar', exact=True)
need('guardado')
tap('Ver mis recuerdos')
need('Fui al mercado')
shot('6-recuerdo')
print('Recorrido completo en Android: OK')
