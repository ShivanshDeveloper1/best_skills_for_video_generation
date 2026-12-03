from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


OUT = Path(r"D:\CapCut Drafts\Shivansh_webdev\Generated_Broll")
OUT.mkdir(parents=True, exist_ok=True)

W, H = 1102, 1920
FONT_XB = r"C:\Users\arvin\AppData\Local\Microsoft\Windows\Fonts\Inter-ExtraBold.ttf"
FONT_B = r"C:\Users\arvin\AppData\Local\Microsoft\Windows\Fonts\Inter-Bold.ttf"
AMBER = "#FEB101"
NAVY = "#071A33"
WHITE = "#FFFFFF"
CYAN = "#32B8F5"


def font(path, size):
    return ImageFont.truetype(path, size)


def add_footer(draw):
    draw.rounded_rectangle((70, 1760, 1032, 1825), radius=32, fill=AMBER)
    draw.text((551, 1792), "GOOD WEBSITE + GROWTH", anchor="mm", font=font(FONT_XB, 42), fill=NAVY)


def base():
    image = Image.new("RGB", (W, H), NAVY)
    return image, ImageDraw.Draw(image)


# 1. Easy website concept
image, draw = base()
draw.rounded_rectangle((130, 240, 972, 1540), radius=54, fill="#0D2748", outline="#FFFFFF", width=5)
draw.text((551, 330), "GOOD WEBSITE", anchor="mm", font=font(FONT_XB, 92), fill=WHITE)
draw.text((551, 430), "EASY", anchor="mm", font=font(FONT_XB, 140), fill=AMBER)
draw.rounded_rectangle((260, 620, 842, 760), radius=26, fill=CYAN)
draw.text((551, 690), "DESIGN", anchor="mm", font=font(FONT_XB, 54), fill=NAVY)
draw.rounded_rectangle((260, 820, 842, 960), radius=26, fill="#FFFFFF")
draw.text((551, 890), "BUILD", anchor="mm", font=font(FONT_XB, 54), fill=NAVY)
draw.rounded_rectangle((260, 1020, 842, 1160), radius=26, fill=CYAN)
draw.text((551, 1090), "LAUNCH", anchor="mm", font=font(FONT_XB, 54), fill=NAVY)
draw.text((551, 1370), "The starting line", anchor="mm", font=font(FONT_B, 52), fill="#C8D7E8")
add_footer(draw)
image.save(OUT / "01_good_website.png")

# 2. Customers growth chart
image, draw = base()
draw.rounded_rectangle((80, 260, 1022, 1510), radius=54, fill="#F7FAFC")
draw.text((551, 360), "LAKHS OF CUSTOMERS", anchor="mm", font=font(FONT_XB, 82), fill=NAVY)
draw.line((180, 1320, 920, 1320), fill="#9AB0C6", width=8)
for x in (230, 410, 590, 770, 880):
    draw.rectangle((x - 45, 1320 - 160 - (x - 230) * 2 // 7, x + 45, 1320), fill=CYAN)
draw.polygon([(220, 1240), (410, 1120), (590, 1000), (770, 770), (910, 560)], fill=None)
draw.line([(220, 1240), (410, 1120), (590, 1000), (770, 770), (910, 560)], fill="#FF6B35", width=18, joint="curve")
for x, y in [(220, 1240), (410, 1120), (590, 1000), (770, 770), (910, 560)]:
    draw.ellipse((x - 18, y - 18, x + 18, y + 18), fill=AMBER)
draw.text((551, 1430), "Acquisition is the real challenge", anchor="mm", font=font(FONT_B, 44), fill=NAVY)
add_footer(draw)
image.save(OUT / "02_customers_growth.png")

# 3. Hardest part barrier
image, draw = base()
draw.rounded_rectangle((130, 260, 972, 1510), radius=54, fill="#102E50")
draw.text((551, 350), "HARDEST PART", anchor="mm", font=font(FONT_XB, 92), fill=AMBER)
draw.text((551, 460), "GET CUSTOMERS", anchor="mm", font=font(FONT_B, 58), fill=WHITE)
steps = [(270, 1300, 480), (390, 1180, 600), (510, 1060, 720), (630, 940, 840)]
for i, (x1, y1, x2) in enumerate(steps):
    draw.rounded_rectangle((x1, y1, x2, y1 + 110), radius=18, fill=CYAN if i % 2 == 0 else "#5ED2FF")
    draw.text(((x1 + x2) // 2, y1 + 55), str(i + 1), anchor="mm", font=font(FONT_XB, 46), fill=NAVY)
draw.line((170, 1335, 920, 1335), fill="#FFFFFF", width=12)
draw.rounded_rectangle((220, 1380, 882, 1460), radius=24, fill="#FF4D4D")
draw.text((551, 1420), "TRAFFIC  +  TRUST  +  SALES", anchor="mm", font=font(FONT_XB, 36), fill=WHITE)
add_footer(draw)
image.save(OUT / "03_hardest_part.png")

# 4. Solution
image, draw = base()
draw.rounded_rectangle((130, 260, 972, 1510), radius=54, fill="#F7FAFC")
draw.text((551, 350), "THE SOLUTION", anchor="mm", font=font(FONT_XB, 92), fill=NAVY)
draw.rounded_rectangle((260, 520, 842, 720), radius=36, fill=AMBER)
draw.text((551, 620), "1  BUILD", anchor="mm", font=font(FONT_XB, 58), fill=NAVY)
draw.rounded_rectangle((260, 760, 842, 960), radius=36, fill=CYAN)
draw.text((551, 860), "2  ACQUIRE", anchor="mm", font=font(FONT_XB, 58), fill=NAVY)
draw.rounded_rectangle((260, 1000, 842, 1200), radius=36, fill=NAVY)
draw.text((551, 1100), "3  CONVERT", anchor="mm", font=font(FONT_XB, 58), fill=WHITE)
draw.text((551, 1370), "SHIVANSH SINGH", anchor="mm", font=font(FONT_XB, 54), fill=NAVY)
add_footer(draw)
image.save(OUT / "04_solution.png")

print(OUT)
