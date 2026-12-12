# Builds index.html from src/app.html, inlining the QR library and the logo.
import base64, pathlib
d = pathlib.Path(__file__).parent
app = (d/'src/app.html').read_text(encoding='utf-8')
qr = (d/'src/qrcode.js').read_text(encoding='utf-8').replace('</script', '<\\/script')
logo = 'data:image/png;base64,' + base64.b64encode((d/'src/logo.png').read_bytes()).decode()
out = app.replace('/*{{QR}}*/', '/* qrcode-generator 1.4.4 (MIT) Kazuhiko Arase */\n' + qr).replace('{{LOGO}}', logo)
(d/'index.html').write_text(out, encoding='utf-8')
print('built', len(out))
