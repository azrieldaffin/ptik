import re

with open('resep.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Change card class: "recipe-card recipe-card-full-body rec-X fade-in" -> "recipe-card-full rec-X fade-in visible"
content = re.sub(
    r'class="recipe-card recipe-card-full-body (rec-\d+) fade-in"',
    r'class="recipe-card-full \1 fade-in visible"',
    content
)

# 2. Add gradient background to image containers
content = re.sub(
    r'<div class="recipe-card-image">',
    '<div class="recipe-card-image" style="background: linear-gradient(135deg, #DAA520 0%, #3E2723 50%, #8B0000 100%);">',
    content
)

# 3. Change title div to h3 (opening tag)
content = re.sub(
    r'<div class="recipe-card-full-title">',
    '<h3 class="recipe-card-full-title">',
    content
)

# 4. Change title closing div to h3 (when followed by recipe-card-full-desc paragraph)
content = re.sub(
    r'(</div>)\n(\s*<p class="recipe-card-full-desc">)',
    r'</h3>\n\2',
    content
)

# 5. Add emojis to meta sections
# Time: <span>XX menit/jam</span> -> <span>⏱️ XX menit/jam</span>
content = re.sub(
    r'<span>([^<]+(?:menit|jam))</span>',
    r'<span>⏱️ \1</span>',
    content
)

# Difficulty: <span>Sedang|Mudah|Sulit</span> -> <span>📊 ...</span>
content = re.sub(
    r'<span>(Sedang|Mudah|Sulit)</span>',
    r'<span>📊 \1</span>',
    content
)

# Portions: <span>X Porsi</span> -> <span>👥 X Porsi</span>
content = re.sub(
    r'<span>(\d+ Porsi)</span>',
    r'<span>👥 \1</span>',
    content
)

# Price: <span>Rp ...</span> -> <span>💰 Rp ...</span>
content = re.sub(
    r'<span>(Rp [^<]+)</span>',
    r'<span>💰 \1</span>',
    content
)

with open('resep.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("All card updates applied successfully!")