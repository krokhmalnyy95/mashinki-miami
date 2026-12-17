import os, sys, subprocess, time
from playwright.sync_api import sync_playwright

# usage: python3 shot.py out.png "3d/scene.html?view=cityL&w=2388&h=1668" 2388 1668   (нужен: npm i three@0.160.0 в папке 3d, playwright + chrome)
out, page_q, W, H = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
srv = subprocess.Popen([sys.executable, "-m", "http.server", "8765", "--bind", "127.0.0.1"],
                       cwd=os.path.dirname(os.path.dirname(os.path.abspath(__file__))), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(0.8)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=[
            "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
            "--ignore-gpu-blocklist", "--no-sandbox"])
        pg = b.new_page(viewport={"width": W, "height": H})
        pg.on("console", lambda m: print("console:", m.text))
        pg.on("pageerror", lambda e: print("pageerror:", e))
        pg.goto(f"http://127.0.0.1:8765/{page_q}")
        pg.wait_for_function("window.done === true", timeout=120000)
        pg.screenshot(path=out, **({} if out.endswith(".jpg") else {"omit_background":True}), **({"type":"jpeg","quality":90} if out.endswith(".jpg") else {}))
        b.close()
finally:
    srv.terminate()
print("saved", out)
