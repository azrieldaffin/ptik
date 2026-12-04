import os

# Map old image paths to new optimized paths
def fix_image_paths():
    # Get all HTML files
    html_files = []
    for root, dirs, files in os.walk('D:\\ptik'):
        for file in files:
            if file.endswith('.html'):
                html_files.append(os.path.join(root, file))

    # Create mapping of old to new paths
    replacements = {}
    for html_file in html_files:
        with open(html_file, 'r', encoding='utf-8') as f:
            content = f.read()
            # Find all image references in the format src="images/xxx"
            import re
            matches = re.findall(r'src="images/([^"]+)"', content)
            for match in matches:
                old_path = f'images/{match}'
                new_path = f'images_optimized/{match}'
                if old_path != new_path:
                    replacements[old_path] = new_path

    # Apply replacements
    for html_file in html_files:
        with open(html_file, 'r', encoding='utf-8') as f:
            content = f.read()

        # Apply all replacements
        for old, new in replacements.items():
            content = content.replace(old, new)

        # Write back to file
        with open(html_file, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"Updated: {html_file}")

if __name__ == "__main__":
    fix_image_paths()