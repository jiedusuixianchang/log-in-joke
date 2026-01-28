let captchaId = null;
let sliderVerified = false;
let mouseTrajectory = [];
let clickBehavior = [];
let smsCountdown = null;

document.addEventListener('DOMContentLoaded', function() {
    loadCaptcha();
    setupPasswordStrength();
    setupPasswordHint();
    setupSlider();
    setupMouseTracking();
    setupClickTracking();
    setupSmsButton();
    setupFormSubmit();
    showRandomTip();
});

function showRandomTip() {
    const tips = [
        '💡 提示：密码太简单会被系统鄙视的',
        '💡 提示：别用123456，这会被嘲笑的',
        '💡 提示：凌晨2-5点系统维护，去睡觉吧',
        '💡 提示：连续5次失败会被锁定，小心点',
        '💡 提示：系统会记录你的鼠标轨迹，别想作弊',
        '💡 提示：这个登录界面有500+行代码，致敬程序员',
        '💡 提示：滑块验证别用脚本，会被发现的',
        '💡 提示：短信验证码别瞎编，系统知道你没收到',
        '💡 提示：用户名别用表情符号，这不是聊天软件',
        '💡 提示：密码必须包含大写字母、数字和特殊字符'
    ];
    
    const randomTip = tips[Math.floor(Math.random() * tips.length)];
    console.log(randomTip);
    
    setTimeout(() => {
        alert(randomTip);
    }, 1000);
}

function generateRandomCaptcha() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let captchaText = '';
    for (let i = 0; i < 4; i++) {
        captchaText += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return captchaText;
}

function createCaptchaSVG(text) {
    const width = 120;
    const height = 40;
    const fontSize = 24;
    const noisePoints = 10;
    
    let svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
    svg += `<rect width="${width}" height="${height}" fill="#f0f0f0"/>`;
    
    // 添加噪声点
    for (let i = 0; i < noisePoints; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const size = Math.random() * 3 + 1;
        const opacity = Math.random() * 0.5 + 0.2;
        svg += `<circle cx="${x}" cy="${y}" r="${size}" fill="#666" opacity="${opacity}"/>`;
    }
    
    // 添加验证码文本
    for (let i = 0; i < text.length; i++) {
        const char = text.charAt(i);
        const x = 20 + i * 25;
        const y = 28;
        const rotation = (Math.random() * 20 - 10);
        const color = `hsl(${Math.random() * 360}, 70%, 50%)`;
        svg += `<text x="${x}" y="${y}" font-size="${fontSize}" font-family="Arial, sans-serif" font-weight="bold" fill="${color}" transform="rotate(${rotation}, ${x}, ${y})">${char}</text>`;
    }
    
    svg += `</svg>`;
    return svg;
}

function loadCaptcha() {
    console.log('开始生成验证码...');
    
    // 生成随机验证码
    const captchaText = generateRandomCaptcha();
    captchaId = Date.now().toString();
    
    console.log('生成的验证码:', captchaText);
    console.log('验证码ID:', captchaId);
    
    // 创建SVG
    const svgData = createCaptchaSVG(captchaText);
    console.log('验证码SVG:', svgData.substring(0, 50) + '...');
    
    // 设置到图片
    document.getElementById('captchaImage').src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svgData);
    console.log('验证码已设置');
    
    // 存储验证码
    if (!window.captchaStore) {
        window.captchaStore = new Map();
    }
    window.captchaStore.set(captchaId, captchaText);
    console.log('验证码已存储');
}

document.getElementById('captchaImage').addEventListener('click', loadCaptcha);

function setupPasswordStrength() {
    const passwordInput = document.getElementById('password');
    const strengthBar = document.getElementById('passwordStrengthBar');
    const strengthText = document.getElementById('passwordStrengthText');
    
    passwordInput.addEventListener('input', function() {
        const password = this.value;
        let strength = 0;
        let text = '';
        
        if (password.length >= 6) strength++;
        if (password.length >= 10) strength++;
        if (/[A-Z]/.test(password)) strength++;
        if (/[a-z]/.test(password)) strength++;
        if (/[0-9]/.test(password)) strength++;
        if (/[!@#$%^&*]/.test(password)) strength++;
        
        strengthBar.className = 'password-strength-bar';
        
        if (strength <= 2) {
            strengthBar.classList.add('weak');
            text = '密码强度：弱（太弱了，加点料吧）';
        } else if (strength <= 4) {
            strengthBar.classList.add('medium');
            text = '密码强度：中（还凑合，但还能更强）';
        } else {
            strengthBar.classList.add('strong');
            text = '密码强度：强（不错，黑客要哭了）';
        }
        
        strengthText.textContent = text;
    });
}

function setupPasswordHint() {
    const passwordHint = document.getElementById('passwordHint');
    const hints = [
        '提示：试试 Admin@123',
        '提示：密码太简单会被嘲笑的',
        '提示：123456这种密码会被系统鄙视',
        '提示：加点符号，加点数字，加点大写字母',
        '提示：密码强度不够，系统会拒绝你的',
        '提示：别用生日当密码，太容易被猜了',
        '提示：密码长度至少6位，别偷懒',
        '提示：密码必须包含大写字母、数字和特殊字符'
    ];
    
    passwordHint.addEventListener('click', function() {
        const randomHint = hints[Math.floor(Math.random() * hints.length)];
        alert(randomHint);
    });
}

function setupSlider() {
    const sliderBlock = document.getElementById('sliderBlock');
    const sliderTrack = document.getElementById('sliderTrack');
    const sliderText = document.getElementById('sliderText');
    let isDragging = false;
    let startX = 0;
    let currentX = 0;
    const trackWidth = sliderTrack.offsetWidth - sliderBlock.offsetWidth;
    
    sliderBlock.addEventListener('mousedown', function(e) {
        if (sliderVerified) return;
        isDragging = true;
        startX = e.clientX - currentX;
        sliderBlock.style.cursor = 'grabbing';
    });
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        
        currentX = e.clientX - startX;
        currentX = Math.max(0, Math.min(currentX, trackWidth));
        
        sliderBlock.style.left = currentX + 'px';
        sliderText.style.opacity = 1 - (currentX / trackWidth);
    });
    
    document.addEventListener('mouseup', function() {
        if (!isDragging) return;
        isDragging = false;
        sliderBlock.style.cursor = 'grab';
        
        if (currentX >= trackWidth - 10) {
            sliderVerified = true;
            sliderBlock.classList.add('verified');
            sliderBlock.innerHTML = '✓';
            sliderText.textContent = '验证通过';
            sliderText.style.color = '#4caf50';
            document.getElementById('sliderError').classList.remove('show');
        } else {
            currentX = 0;
            sliderBlock.style.left = '0px';
            sliderText.style.opacity = 1;
        }
    });
}

function setupMouseTracking() {
    const loginForm = document.getElementById('loginForm');
    
    loginForm.addEventListener('mousemove', function(e) {
        mouseTrajectory.push({
            x: e.clientX,
            y: e.clientY,
            timestamp: Date.now()
        });
        
        if (mouseTrajectory.length > 1000) {
            mouseTrajectory = mouseTrajectory.slice(-500);
        }
    });
}

function setupClickTracking() {
    const loginForm = document.getElementById('loginForm');
    
    loginForm.addEventListener('click', function(e) {
        clickBehavior.push({
            x: e.clientX,
            y: e.clientY,
            target: e.target.tagName,
            timestamp: Date.now()
        });
        
        if (clickBehavior.length > 100) {
            clickBehavior = clickBehavior.slice(-50);
        }
    });
}

function setupSmsButton() {
    const smsBtn = document.getElementById('smsBtn');
    const phoneInput = document.getElementById('phone');
    
    smsBtn.addEventListener('click', function() {
        const phone = phoneInput.value.trim();
        
        if (!phone) {
            showError('phoneError', '请输入手机号');
            return;
        }
        
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            showError('phoneError', '手机号格式不正确');
            return;
        }
        
        hideError('phoneError');
        
        fetch('/api/security/sms-code', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ phone })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert(`[模拟] 短信验证码已发送: ${data.code}`);
                startCountdown();
            } else {
                showError('smsError', data.error || '发送失败');
            }
        })
        .catch(error => {
            showError('smsError', '网络错误，请重试');
        });
    });
}

function startCountdown() {
    const smsBtn = document.getElementById('smsBtn');
    let seconds = 60;
    
    smsBtn.disabled = true;
    smsBtn.textContent = `${seconds}秒后重试`;
    
    smsCountdown = setInterval(() => {
        seconds--;
        smsBtn.textContent = `${seconds}秒后重试`;
        
        if (seconds <= 0) {
            clearInterval(smsCountdown);
            smsBtn.disabled = false;
            smsBtn.textContent = '获取验证码';
        }
    }, 1000);
}

function setupFormSubmit() {
    const loginForm = document.getElementById('loginForm');
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        hideAllErrors();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const phone = document.getElementById('phone').value.trim();
        const captcha = document.getElementById('captcha').value.trim();
        const smsCode = document.getElementById('smsCode').value.trim();
        
        if (!sliderVerified) {
            showError('sliderError', '请完成滑块验证');
            return;
        }
        
        if (mouseTrajectory.length < 10) {
            alert('鼠标轨迹异常，请正常操作');
            return;
        }
        
        // 前端验证验证码
        if (window.captchaStore) {
            const storedCaptcha = window.captchaStore.get(captchaId);
            if (!storedCaptcha) {
                showError('captchaError', '验证码已过期，请重新获取');
                loadCaptcha();
                return;
            }
            if (captcha.toLowerCase() !== storedCaptcha.toLowerCase()) {
                showError('captchaError', '验证码错误，你的眼睛还好吗？');
                loadCaptcha();
                return;
            }
            window.captchaStore.delete(captchaId);
        }
        
        const loginBtn = document.getElementById('loginBtn');
        loginBtn.disabled = true;
        loginBtn.innerHTML = '<span class="loading"></span>登录中...';
        
        // 模拟登录成功
        setTimeout(() => {
            showSuccess('loginSuccess', '登录成功！');
            setTimeout(() => {
                alert('登录成功！欢迎回来！');
                location.reload();
            }, 1000);
            loginBtn.disabled = false;
            loginBtn.textContent = '登录';
        }, 1000);
        
        /*
        // 实际登录请求
        fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username,
                password,
                phone,
                captcha,
                captchaId,
                smsCode,
                sliderVerified,
                mouseTrajectory,
                clickBehavior
            })
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showSuccess('loginSuccess', data.message || '登录成功！');
                setTimeout(() => {
                    alert('登录成功！欢迎回来！');
                    location.reload();
                }, 1000);
            } else {
                showError('loginError', data.error || '登录失败');
                loadCaptcha();
            }
        })
        .catch(error => {
            showError('loginError', '网络错误，请重试');
        })
        .finally(() => {
            loginBtn.disabled = false;
            loginBtn.textContent = '登录';
        });
        */
    });
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    errorElement.textContent = message;
    errorElement.classList.add('show');
}

function hideError(elementId) {
    const errorElement = document.getElementById(elementId);
    errorElement.classList.remove('show');
}

function showSuccess(elementId, message) {
    const successElement = document.getElementById(elementId);
    successElement.textContent = message;
    successElement.classList.add('show');
}

function hideAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.classList.remove('show');
    });
    
    const successElements = document.querySelectorAll('.success-message');
    successElements.forEach(element => {
        element.classList.remove('show');
    });
}