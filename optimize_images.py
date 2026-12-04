from PIL import Image
import os

# Configuration
IMG_DIR = "images"
OUTPUT_DIR = "images_optimized"
MAX_DIMENSION = 560  # max width or height in pixels
PNG_COMPRESSION = 9  # maximum PNG compression (lossless)
JPEG_QUALITY = 75    # good balance of quality/size for JPEGs

os.makedirs(OUTPUT_DIR, exist_ok=True)

def optimize_image(input_path, output_path):
    with Image.open(input_path) as img:
        # Convert JPEG to RGB if needed (some JPEGs might be CMYK)
        if img.mode not in ("RGB", "RGBA"):
            img = img.convert("RGB")

        # Get current dimensions
        width, height = img.size
        print(f"Processing {os.path.basename(input_path)}: {width}x{height}")

        # Calculate new dimensions while preserving aspect ratio
        if max(width, height) > MAX_DIMENSION:
            # Determine which dimension to scale
            if width > height:
                new_width = MAX_DIMENSION
                new_height = int(height * (MAX_DIMENSION / width))
            else:
                new_height = MAX_DIMENSION
                new_width = int(width * (MAX_DIMENSION / height))

            # Resize image
            resized_img = img.resize((new_width, new_height), Image.LANCZOS)

            # Save with appropriate format and compression
            if input_path.lower().endswith('.png'):
                resized_img.save(output_path, 'PNG', optimize=True, compress_level=PNG_COMPRESSION)
            else:  # JPEG
                resized_img.save(output_path, 'JPEG', quality=JPEG_QUALITY, optimize=True)
            print(f"  -> Resized to {new_width}x{new_height}, saved to {output_path}")
        else:
            # No resizing needed, just copy with compression
            if input_path.lower().endswith('.png'):
                img.save(output_path, 'PNG', optimize=True, compress_level=PNG_COMPRESSION)
            else:
                img.save(output_path, 'JPEG', quality=JPEG_QUALITY, optimize=True)
            print(f"  -> Already optimized size, saved to {output_path}")

# Process all images
for filename in os.listdir(IMG_DIR):
    if filename.lower().endswith(('.png', '.jpg', '.jpeg')):
        input_path = os.path.join(IMG_DIR, filename)
        output_path = os.path.join(OUTPUT_DIR, filename)
        optimize_image(input_path, output_path)

print("Image optimization complete!")