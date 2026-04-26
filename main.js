/**
 * Color Mix Lab - Main Logic
 * Implementation of RYB (Red-Yellow-Blue) color mixing for art education.
 */

class ColorMixer {
    constructor() {
        this.state = {
            red: 0,
            yellow: 0,
            blue: 0,
            total: 0,
            maxTotal: 10
        };

        this.elements = {
            liquid: document.getElementById('liquid'),
            colorName: document.getElementById('color-name'),
            colorHex: document.getElementById('color-hex'),
            resetBtn: document.getElementById('reset-btn'),
            scaleRange: document.getElementById('scale-range'),
            app: document.getElementById('app'),
            colorBtns: document.querySelectorAll('.color-btn')
        };

        this.init();
    }

    init() {
        // Color Buttons
        this.elements.colorBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.addColor(btn.dataset.color);
            });
        });

        // Reset Button
        this.elements.resetBtn.addEventListener('click', () => {
            this.reset();
        });

        // Scale Range
        this.elements.scaleRange.addEventListener('input', (e) => {
            document.documentElement.style.setProperty('--ui-scale', e.target.value);
        });

        this.updateUI();
    }

    addColor(color) {
        if (this.state.total >= this.state.maxTotal) {
            alert('비커가 가득 찼습니다! 초기화 후 다시 시작하세요.');
            return;
        }

        this.state[color]++;
        this.state.total++;
        this.updateUI();
    }

    reset() {
        this.state = {
            red: 0,
            yellow: 0,
            blue: 0,
            total: 0,
            maxTotal: 10
        };
        this.updateUI();
    }

    /**
     * Simplified RYB to RGB conversion
     * Based on ratios and common artistic color wheels
     */
    getMixedColor() {
        if (this.state.total === 0) return { rgb: [255, 255, 255], name: '색을 선택하세요' };

        const r = this.state.red / this.state.total;
        const y = this.state.yellow / this.state.total;
        const b = this.state.blue / this.state.total;

        // RYB interpolation map (Approximate)
        // [R, Y, B] -> [Red, Yellow, Blue, Orange, Green, Purple, Black, White]
        
        // Simplified approach: convert RYB ratios to RGB
        // We use a trilinear interpolation on a cube
        const rybMap = [
            [255, 255, 255], // 0,0,0 (White - shouldn't happen if total > 0)
            [255, 0, 0],     // 1,0,0 (Red)
            [255, 255, 0],   // 0,1,0 (Yellow)
            [0, 0, 255],     // 0,0,1 (Blue)
            [255, 165, 0],   // 1,1,0 (Orange)
            [0, 255, 0],     // 0,1,1 (Green - Artistically yellow+blue)
            [128, 0, 128],   // 1,0,1 (Purple)
            [50, 50, 50]      // 1,1,1 (Dark Brown/Black)
        ];

        // This is a very simplified barycentric coordinate mix for educational visualization
        const redRGB = [255, 62, 62];
        const yellowRGB = [255, 217, 61];
        const blueRGB = [79, 172, 254];
        
        let mixR = (r * redRGB[0] + y * yellowRGB[0] + b * blueRGB[0]);
        let mixG = (r * redRGB[1] + y * yellowRGB[1] + b * blueRGB[1]);
        let mixB = (r * redRGB[2] + y * yellowRGB[2] + b * blueRGB[2]);

        // Adjustments for artistic secondary colors
        // If Red + Yellow -> Orange
        if (this.state.red > 0 && this.state.yellow > 0 && this.state.blue === 0) {
            mixR = 255;
            mixG = 120 + (y * 80); // Orange shift
            mixB = 0;
        }
        // If Yellow + Blue -> Green
        if (this.state.yellow > 0 && this.state.blue > 0 && this.state.red === 0) {
            mixR = 0 + (y * 50);
            mixG = 180 + (y * 70);
            mixB = 50;
        }
        // If Red + Blue -> Purple
        if (this.state.red > 0 && this.state.blue > 0 && this.state.yellow === 0) {
            mixR = 120 + (r * 50);
            mixG = 30;
            mixB = 180 + (b * 50);
        }
        // If all three -> Neutral/Brownish
        if (this.state.red > 0 && this.state.yellow > 0 && this.state.blue > 0) {
            const min = Math.min(r, y, b);
            mixR -= min * 100;
            mixG -= min * 100;
            mixB -= min * 100;
        }

        const rgb = [
            Math.max(0, Math.min(255, Math.round(mixR))),
            Math.max(0, Math.min(255, Math.round(mixG))),
            Math.max(0, Math.min(255, Math.round(mixB)))
        ];

        return {
            rgb,
            hex: this.rgbToHex(rgb[0], rgb[1], rgb[2]),
            name: this.getColorName()
        };
    }

    getColorName() {
        const { red, yellow, blue } = this.state;
        if (red > 0 && yellow === 0 && blue === 0) return '빨강';
        if (yellow > 0 && red === 0 && blue === 0) return '노랑';
        if (blue > 0 && red === 0 && yellow === 0) return '파랑';
        
        if (red > 0 && yellow > 0 && blue === 0) return '주황';
        if (yellow > 0 && blue > 0 && red === 0) return '초록';
        if (red > 0 && blue > 0 && yellow === 0) return '보라';
        
        if (red > 0 && yellow > 0 && blue > 0) return '갈색';
        
        return '색을 섞는 중...';
    }

    rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    }

    updateUI() {
        const { rgb, hex, name } = this.getMixedColor();
        const height = (this.state.total / this.state.maxTotal) * 100;

        this.elements.liquid.style.height = `${height}%`;
        this.elements.liquid.style.backgroundColor = hex;
        
        this.elements.colorName.textContent = this.state.total === 0 ? '색을 선택하세요' : name;
        this.elements.colorHex.textContent = this.state.total === 0 ? '#FFFFFF' : hex;
        
        // Add subtle animation when adding color
        if (this.state.total > 0) {
            this.elements.liquid.animate([
                { transform: 'scaleY(1)' },
                { transform: 'scaleY(1.05)' },
                { transform: 'scaleY(1)' }
            ], {
                duration: 400,
                easing: 'ease-out'
            });
        }
    }
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
    new ColorMixer();
});
