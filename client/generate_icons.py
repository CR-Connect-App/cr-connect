import os
from PIL import Image, ImageDraw

def generate_android_icons():
    source_icon_path = os.path.join(os.path.dirname(__file__), 'assets', 'icon.png')
    res_dir = os.path.join(os.path.dirname(__file__), 'android', 'app', 'src', 'main', 'res')
    
    if not os.path.exists(source_icon_path):
        print(f"Source icon not found at {source_icon_path}")
        return

    src_img = Image.open(source_icon_path).convert('RGBA')

    densities = {
        'mipmap-mdpi': (48, 108),
        'mipmap-hdpi': (72, 162),
        'mipmap-xhdpi': (96, 216),
        'mipmap-xxhdpi': (144, 324),
        'mipmap-xxxhdpi': (192, 432)
    }

    for folder, (icon_size, fg_size) in densities.items():
        folder_path = os.path.join(res_dir, folder)
        os.makedirs(folder_path, exist_ok=True)

        # 1. Standard ic_launcher.png
        launcher_img = src_img.resize((icon_size, icon_size), Image.Resampling.LANCZOS)
        launcher_img.save(os.path.join(folder_path, 'ic_launcher.png'), 'PNG')

        # 2. Round ic_launcher_round.png
        mask = Image.new('L', (icon_size, icon_size), 0)
        draw = ImageDraw.Draw(mask)
        draw.ellipse((0, 0, icon_size, icon_size), fill=255)
        round_img = Image.new('RGBA', (icon_size, icon_size), (0, 0, 0, 0))
        round_img.paste(launcher_img, (0, 0), mask=mask)
        round_img.save(os.path.join(folder_path, 'ic_launcher_round.png'), 'PNG')

        # 3. Adaptive Foreground ic_launcher_foreground.png (Safe zone scaled inside fg_size)
        fg_canvas = Image.new('RGBA', (fg_size, fg_size), (0, 0, 0, 0))
        inner_logo_size = int(fg_size * 0.72)
        inner_logo = src_img.resize((inner_logo_size, inner_logo_size), Image.Resampling.LANCZOS)
        
        # Round the inner logo slightly for adaptive foreground
        logo_mask = Image.new('L', (inner_logo_size, inner_logo_size), 0)
        logo_draw = ImageDraw.Draw(logo_mask)
        logo_draw.rounded_rectangle((0, 0, inner_logo_size, inner_logo_size), radius=int(inner_logo_size * 0.22), fill=255)
        
        offset = (fg_size - inner_logo_size) // 2
        fg_canvas.paste(inner_logo, (offset, offset), mask=logo_mask)
        fg_canvas.save(os.path.join(folder_path, 'ic_launcher_foreground.png'), 'PNG')

        print(f"Generated icons for {folder}: launcher={icon_size}x{icon_size}, fg={fg_size}x{fg_size}")

    print("All Android app icons generated successfully!")

if __name__ == '__main__':
    generate_android_icons()
