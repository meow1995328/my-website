// ============================================
// 个人网站脚本 v0.3.5
// ============================================
console.log('XueXue的个人网站已加载！v0.3.5');

// ========== 页面加载早期检查URL参数，设置动画类型 ==========
// 在DOMContentLoaded之前执行，确保View Transitions能正确应用
(function checkTransitionParam() {
    const urlParams = new URLSearchParams(window.location.search);
    const transitionType = urlParams.get('transition');
    
    if (transitionType === 'dissolve') {
        document.documentElement.classList.add('fh-transition-dissolve');
        
        setTimeout(() => {
            document.documentElement.classList.remove('fh-transition-dissolve');
        }, 600);
    }
})();

// ========== 页面初始化（首次加载 + PJAX换页后都会调用） ==========
window.reinitPageScripts = function() {
    console.log('DOM加载完成');

    // 初始化页面切换动画
    initViewTransitions();

    // 初始化子导航高亮效果
    initSubNavHighlight();

    // 初始化平滑滚动效果
    initSmoothScroll();

    // 初始化留言板表单处理
    initMessageForm();

    // 初始化订阅表单处理
    initSubscribeForm();

    // 初始化模块卡片动画
    initModuleCardsAnimation();

    // 初始化链接项动画
    initLinkItemsAnimation();

    // 初始化首页作品卡片的书页揭幕与指针柔光
    initHomeFeaturedMotion();

    // 初始化左侧导航栏高亮
    initSideNav();

    // 初始化关于我页面卡片点击缩放动画
    initFhCardAnimation();

    // 初始化返回顶部按钮
    initBackToTop();

    // 同步导航栏实高到 CSS 变量（导航折行时让内容自动让位）
    initHeaderOffset();

    // 生成导航悬浮子菜单
    initNavDropdowns();

    // 初始化返回上一层页面按钮
    initBackToParent();

    // 初始化家庭生活弹窗
    initFamilyModal();

    // 初始化电影详情弹窗
    initMovieModal();

    // 初始化兴趣特长弹窗
    initInterestModal();

    // 全站弹窗统一关闭体验（ESC兜底/操作提示/底部关闭按钮）
    initModalEnhancements();

    // 初始化项目分类筛选
    initProjectFilters();

    // 初始化站内搜索
    initSearch();
};

document.addEventListener('DOMContentLoaded', window.reinitPageScripts);

// 浏览器后退/前进时重新触发 fh-card 弹入动画（全局生效）
window.addEventListener('pageshow', function(e) {
    if (e.persisted) {  // 从 bfcache 恢复（浏览器后退）
        replayFhCardAnimation();
    }
});

/**
 * 重新触发 fh-card / ack-tag / service-item / info-hex 弹入动画
 * 用短延时清除 animation → 强制 reflow → 重新加 animation
 */
function replayFhCardAnimation() {
    const cards = document.querySelectorAll('.fh-card, .ack-tag, .service-item, .info-hex');
    if (cards.length === 0) return;

    // 先移除动画
    cards.forEach(el => { el.style.animation = 'none'; });

    // 强制 reflow（让浏览器必须重新计算样式）
    void document.documentElement.offsetWidth;

    // 恢复动画，浏览器会重新播放
    cards.forEach(el => { el.style.animation = ''; });
}

/**
 * ============================================
 * View Transitions 页面切换动画
 * 使用浏览器原生 @view-transition CSS 实现跨文档导航过渡
 * 电脑端：3D翻转效果
 * 移动端：滑动推拉效果
 * ============================================
 */
function initViewTransitions() {
    // CSS中已配置 @view-transition { navigation: auto; }
    // 浏览器会自动处理页面切换动画，无需JS拦截
}

/**
 * ============================================
 * 子导航高亮效果
 * 当滚动到某个section时，对应的子导航链接高亮
 * ============================================
 */
function initSubNavHighlight() {
    // 获取所有子导航链接
    const subNavLinks = document.querySelectorAll('.sub-nav-link');
    
    // 如果没有子导航链接，直接返回
    if (subNavLinks.length === 0) return;
    
    // 监听窗口滚动事件
    window.addEventListener('scroll', function() {
        // 当前滚动位置（加上150px偏移量，让高亮更及时）
        const scrollPosition = window.scrollY + 150;
        
        // 获取所有带有id属性的h2标题（作为section锚点）
        const sections = document.querySelectorAll('h2[id]');
        
        // 遍历每个section，判断当前滚动位置是否在该section范围内
        sections.forEach(section => {
            const sectionTop = section.offsetTop;         // section顶部位置
            const sectionHeight = section.parentElement.offsetHeight; // section高度
            
            // 检查滚动位置是否在当前section范围内
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                const targetId = section.getAttribute('id'); // 获取section的id
                
                // 更新所有子导航链接的高亮状态
                subNavLinks.forEach(link => {
                    const href = link.getAttribute('href');
                    // 如果链接指向当前section，则高亮
                    if (href === `#${targetId}`) {
                        link.style.background = 'rgba(0, 120, 212, 0.3)'; // 蓝色背景
                        link.style.color = '#ffffff';                      // 白色文字
                    } else {
                        // 否则恢复默认样式
                        link.style.background = '';
                        link.style.color = '';
                    }
                });
            }
        });
    });
}

/**
 * ============================================
 * 平滑滚动效果
 * 点击锚点链接时平滑滚动到目标位置，确保目标区域顶部对齐页面顶端
 * ============================================
 */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const target = document.querySelector(targetId);
            
            if (target) {
                const header = document.querySelector('.header');
                const headerHeight = header ? header.offsetHeight : 50;
                const offset = 20;
                
                const rect = target.getBoundingClientRect();
                const targetPosition = window.scrollY + rect.top - headerHeight - offset;
                
                smoothScrollTo(targetPosition, 400);
                
                updateSideNavHighlight(targetId.substring(1));
            }
        });
    });
}

function smoothScrollTo(targetPosition, duration = 400) {
    const startPosition = window.scrollY;
    const distance = targetPosition - startPosition;
    const startTime = performance.now();
    
    function scrollStep(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        
        window.scrollTo({
            top: startPosition + distance * easeProgress,
            behavior: 'instant'
        });
        
        if (progress < 1) {
            requestAnimationFrame(scrollStep);
        }
    }
    
    requestAnimationFrame(scrollStep);
}

/**
 * ============================================
 * 留言板表单处理
 * ============================================
 */
function initMessageForm() {
    // 获取留言表单
    const messageForm = document.querySelector('.message-form');
    
    // 如果没有表单，直接返回
    if (!messageForm) return;
    
    // 添加表单提交事件监听
    messageForm.addEventListener('submit', function(e) {
        e.preventDefault(); // 阻止表单默认提交
        
        // 获取姓名和留言输入框
        const nameInput = this.querySelector('input[name="name"]');
        const messageInput = this.querySelector('textarea[name="message"]');
        
        // 验证输入框是否存在
        if (!nameInput || !messageInput) return;
        
        // 获取输入值（去除首尾空格）
        const name = nameInput.value.trim();
        const message = messageInput.value.trim();
        
        // 验证输入是否为空
        if (name === '' || message === '') {
            alert('请填写姓名和留言内容');
            return;
        }
        
        // 模拟提交成功（实际项目中需要连接后端API）
        alert(`感谢 ${name} 的留言！\n您的留言已成功提交。`);
        
        // 清空表单
        nameInput.value = '';
        messageInput.value = '';
    });
}

/**
 * ============================================
 * 订阅表单处理
 * ============================================
 */
function initSubscribeForm() {
    // 获取所有订阅输入框
    const subscribeInputs = document.querySelectorAll('.subscribe-input');
    
    // 为每个输入框添加键盘事件监听
    subscribeInputs.forEach(input => {
        input.addEventListener('keypress', function(e) {
            // 只处理回车键
            if (e.key === 'Enter') {
                e.preventDefault(); // 阻止默认行为
                
                const email = this.value.trim(); // 获取输入的邮箱（去除首尾空格）
                
                // 验证邮箱是否为空或格式不正确
                if (email === '' || !isValidEmail(email)) {
                    alert('请输入有效的邮箱地址');
                    return;
                }
                
                // 模拟订阅成功
                alert(`感谢订阅！\n订阅邮箱：${email}\n您将收到最新的内容更新通知。`);
                
                // 清空输入框
                this.value = '';
            }
        });
    });
}

/**
 * ============================================
 * 验证邮箱格式
 * 使用正则表达式验证邮箱格式是否正确
 * @param {string} email - 待验证的邮箱地址
 * @returns {boolean} - 验证结果：true表示有效，false表示无效
 * ============================================
 */
function isValidEmail(email) {
    // 邮箱正则表达式：用户名@域名.后缀
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * ============================================
 * 模块卡片动画
 * 鼠标悬停时卡片向上移动
 * ============================================
 */
function initModuleCardsAnimation() {
    // 获取所有模块卡片
    const moduleCards = document.querySelectorAll('.module-card');
    
    // 为每个卡片添加鼠标进入和离开事件
    moduleCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            // 鼠标进入：向上移动5px
            this.style.transform = 'translateY(-5px)';
        });
        
        card.addEventListener('mouseleave', function() {
            // 鼠标离开：恢复原位
            this.style.transform = 'translateY(0)';
        });
    });
}

/**
 * ============================================
 * 链接项动画
 * 鼠标悬停时链接项向右移动
 * ============================================
 */
function initLinkItemsAnimation() {
    // 获取所有链接项
    const linkItems = document.querySelectorAll('.link-item');
    
    // 为每个链接项添加鼠标进入和离开事件
    linkItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            // 鼠标进入：向右移动5px
            this.style.transform = 'translateX(5px)';
        });
        
        item.addEventListener('mouseleave', function() {
            // 鼠标离开：恢复原位
            this.style.transform = 'translateX(0)';
        });
    });
}

/**
 * ============================================
 * 首页作品卡片：书页揭幕 + 阅读线 + 指针柔光
 * - 入场按当前网格列顺序错峰，每张卡只播放一次
 * - 鼠标/可悬停笔追随柔光；触屏仅按下时反馈，不拦截点击或滚动
 * - PJAX 重初始化前清理观察器、事件和动态装饰，避免重复绑定
 * ============================================
 */
function initHomeFeaturedMotion() {
    if (typeof window.__homeFeaturedMotionCleanup === 'function') {
        window.__homeFeaturedMotionCleanup();
    }
    window.__homeFeaturedMotionCleanup = null;

    const cards = Array.from(document.querySelectorAll(
        '#latest .featured-item:not(.featured-item-placeholder), #featured .featured-item:not(.featured-item-placeholder)'
    ));
    if (cards.length === 0) return;

    const controller = new AbortController();
    const signal = controller.signal;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointer = window.matchMedia('(any-pointer: coarse)');
    const touchIntroTimers = new Map();
    const pointerReleaseTimers = new Map();
    let observer = null;

    function clearTimer(timerMap, card) {
        clearTimeout(timerMap.get(card));
        timerMap.delete(card);
    }

    function clearMotionState(card) {
        clearTimer(touchIntroTimers, card);
        clearTimer(pointerReleaseTimers, card);
        card.classList.remove(
            'home-card-motion-pending',
            'home-card-motion-reveal',
            'home-card-hover-active',
            'home-card-pointer-active',
            'home-card-touch-intro'
        );
        card.style.removeProperty('--home-card-delay');
    }

    function showTouchIntro(card) {
        if (!coarsePointer.matches || motionPreference.matches || !card.isConnected) return;
        if (card.classList.contains('home-card-pointer-active')) return;
        clearTimer(touchIntroTimers, card);
        card.classList.add('home-card-touch-intro');
        touchIntroTimers.set(card, setTimeout(() => {
            card.classList.remove('home-card-touch-intro');
            touchIntroTimers.delete(card);
        }, 850));
    }

    function finishReveal(event) {
        if (event.target !== event.currentTarget || event.animationName !== 'homeCardUnveil') return;
        const card = event.currentTarget;
        card.classList.remove('home-card-motion-reveal');
        card.style.removeProperty('--home-card-delay');
        if (event.type === 'animationend') showTouchIntro(card);
    }

    function setPointerPosition(card, event) {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
        const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
        card.style.setProperty('--home-pointer-x', `${x.toFixed(2)}%`);
        card.style.setProperty('--home-pointer-y', `${y.toFixed(2)}%`);
    }

    cards.forEach(card => {
        const openMark = document.createElement('span');
        openMark.className = 'home-card-open-mark';
        openMark.setAttribute('aria-hidden', 'true');
        openMark.textContent = '↗';
        card.appendChild(openMark);

        card.addEventListener('animationend', finishReveal, { signal });
        card.addEventListener('animationcancel', finishReveal, { signal });

        card.addEventListener('pointerenter', event => {
            if (motionPreference.matches || event.pointerType === 'touch') return;
            if (event.pointerType === 'pen' && event.buttons !== 0) return;
            setPointerPosition(card, event);
            card.classList.add('home-card-hover-active');
        }, { signal });

        card.addEventListener('pointermove', event => {
            if (motionPreference.matches) return;
            if (event.pointerType === 'touch') {
                // 手指按住后可跟随移动；浏览器开始滚动时会触发 pointercancel 并清除反馈。
                if (card.classList.contains('home-card-pointer-active')) setPointerPosition(card, event);
                return;
            }
            setPointerPosition(card, event);
        }, { signal });

        card.addEventListener('pointerdown', event => {
            if (motionPreference.matches) return;
            clearTimer(touchIntroTimers, card);
            clearTimer(pointerReleaseTimers, card);
            card.classList.remove('home-card-touch-intro');
            setPointerPosition(card, event);
            card.classList.add('home-card-pointer-active');
        }, { signal });

        card.addEventListener('pointerup', event => {
            if (event.pointerType === 'touch') {
                // 给轻点留出极短的柔光停留；不延迟 click、跳转或弹窗。
                clearTimer(pointerReleaseTimers, card);
                pointerReleaseTimers.set(card, setTimeout(() => {
                    card.classList.remove('home-card-pointer-active');
                    pointerReleaseTimers.delete(card);
                }, 180));
            } else {
                card.classList.remove('home-card-pointer-active');
            }
        }, { signal });

        card.addEventListener('pointercancel', () => {
            clearTimer(pointerReleaseTimers, card);
            card.classList.remove('home-card-pointer-active', 'home-card-hover-active');
        }, { signal });

        card.addEventListener('pointerleave', event => {
            card.classList.remove('home-card-hover-active');
            if (event.pointerType !== 'touch') card.classList.remove('home-card-pointer-active');
        }, { signal });
    });

    if (!motionPreference.matches && 'IntersectionObserver' in window) {
        cards.forEach(card => card.classList.add('home-card-motion-pending'));
        observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const card = entry.target;
                observer.unobserve(card);

                const grid = card.parentElement;
                const gridCards = Array.from(grid.children).filter(item => item.classList.contains('featured-item'));
                const columns = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length);
                const columnIndex = Math.max(0, gridCards.indexOf(card)) % columns;
                card.style.setProperty('--home-card-delay', `${columnIndex * 75}ms`);
                card.classList.remove('home-card-motion-pending');
                card.classList.add('home-card-motion-reveal');
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        cards.forEach(card => observer.observe(card));
    }

    motionPreference.addEventListener('change', event => {
        if (!event.matches) return;
        if (observer) observer.disconnect();
        cards.forEach(clearMotionState);
    }, { signal });

    window.__homeFeaturedMotionCleanup = function() {
        controller.abort();
        if (observer) observer.disconnect();
        cards.forEach(card => {
            clearMotionState(card);
            const openMark = card.querySelector('.home-card-open-mark');
            if (openMark) openMark.remove();
            card.style.removeProperty('--home-pointer-x');
            card.style.removeProperty('--home-pointer-y');
        });
    };
}

/**
 * ============================================
 * 左侧导航栏滚动高亮
 * 当滚动到某个section时，对应的左侧导航链接高亮
 * 用于个人简历页面的左侧竖向导航
 * ============================================
 */
function updateSideNavHighlight(sectionId) {
    const sideNavLinks = document.querySelectorAll('.side-nav-item');
    sideNavLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === `#${sectionId}`) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function initSideNav() {
    const sideNavLinks = document.querySelectorAll('.side-nav-item');
    if (sideNavLinks.length === 0) return;
    
    const header = document.querySelector('.header');
    const headerHeight = header ? header.offsetHeight : 50;
    const triggerOffset = 200;
    
    function updateHighlight() {
        const sections = document.querySelectorAll('.timeline-section[id], .hero-card[id], .container[id]');
        let currentSectionId = '';
        
        sections.forEach(section => {
            const rect = section.getBoundingClientRect();
            const sectionTop = rect.top;
            const sectionBottom = rect.bottom;
            
            const triggerLine = headerHeight + triggerOffset;
            
            if (sectionTop < triggerLine && sectionBottom > triggerLine) {
                currentSectionId = section.getAttribute('id');
            }
        });
        
        updateSideNavHighlight(currentSectionId);
    }
    
    window.addEventListener('scroll', updateHighlight);
    updateHighlight();
}

/**
 * ============================================
 * 项目分类筛选功能
 * 支持多选筛选，点击标签按钮切换分类显示
 * ============================================
 */
function initProjectFilters() {
    try {
        const filterButtons = document.querySelectorAll('.filter-btn');
        const projectItems = document.querySelectorAll('.project-item');
        
        if (!filterButtons.length || !projectItems.length) {
            console.log('项目筛选元素未找到');
            return;
        }
        
        console.log('项目筛选初始化成功，找到', filterButtons.length, '个按钮，', projectItems.length, '个项目');
        
        let activeFilters = ['all'];
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const filter = this.getAttribute('data-filter');
                
                if (filter === 'all') {
                    activeFilters = ['all'];
                } else {
                    activeFilters = activeFilters.filter(f => f !== 'all');
                    const idx = activeFilters.indexOf(filter);
                    if (idx > -1) {
                        activeFilters.splice(idx, 1);
                    } else {
                        activeFilters.push(filter);
                    }
                    
                    if (!activeFilters.length) {
                        activeFilters = ['all'];
                    }
                }
                
                filterButtons.forEach(b => {
                    if (activeFilters.includes(b.getAttribute('data-filter'))) {
                        b.classList.add('active');
                    } else {
                        b.classList.remove('active');
                    }
                });
                
                projectItems.forEach(item => {
                    const category = item.getAttribute('data-category');
                    
                    if (activeFilters.includes('all') || activeFilters.includes(category)) {
                        item.classList.remove('hidden');
                    } else {
                        item.classList.add('hidden');
                    }
                });
            });
        });
    } catch (e) {
        console.error('项目筛选初始化失败:', e);
    }
}

/**
 * ============================================
 * 工具函数：显示加载状态
 * 将元素设置为半透明并禁用交互
 * @param {HTMLElement} element - 要设置加载状态的元素
 * ============================================
 */
function showLoading(element) {
    element.style.opacity = '0.6';       // 半透明
    element.style.pointerEvents = 'none'; // 禁用鼠标事件
}

/**
 * ============================================
 * 工具函数：隐藏加载状态
 * 将元素恢复为正常状态
 * @param {HTMLElement} element - 要恢复的元素
 * ============================================
 */
function hideLoading(element) {
    element.style.opacity = '1';      // 完全不透明
    element.style.pointerEvents = ''; // 恢复鼠标事件
}

/**
 * ============================================
 * 关于我页面卡片点击缩放动画
 * 点击卡片时触发缩放效果，然后跳转页面
 * 使用 JS 控制动画，通过URL参数传递动画类型给目标页面
 * ============================================
 */
function initFhCardAnimation() {
    const fhCards = document.querySelectorAll('.fh-card');
    if (fhCards.length === 0) return;
    
    fhCards.forEach(card => {
        card.addEventListener('click', function(e) {
            e.preventDefault();
            const href = this.getAttribute('href');
            if (!href) return;
            
            const rect = this.getBoundingClientRect();
            
            const overlay = document.createElement('div');
            const computedStyle = getComputedStyle(this);
            overlay.style.cssText = `
                position: fixed;
                top: ${rect.top}px;
                left: ${rect.left}px;
                width: ${rect.width}px;
                height: ${rect.height}px;
                z-index: 9999;
                background: ${computedStyle.background};
                background-image: ${computedStyle.backgroundImage};
                border-radius: ${computedStyle.borderRadius};
                border: none;
                padding: ${computedStyle.padding};
                display: flex;
                flex-direction: column;
                justify-content: flex-start;
                align-items: flex-start;
                box-sizing: border-box;
                pointer-events: none;
                overflow: hidden;
                will-change: transform, opacity;
                transform-origin: center center;
            `;
            
            overlay.innerHTML = this.innerHTML;
            document.body.appendChild(overlay);
            
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    overlay.style.transition = 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.15s cubic-bezier(0.4, 0, 1, 1)';
                    overlay.style.transform = 'scale(2)';
                    overlay.style.opacity = '0';
                });
            });
            
            const urlWithParam = href.includes('?')
                ? href + '&transition=dissolve'
                : href + '?transition=dissolve';

            // 优先走 PJAX 无刷新导航（背景音乐不中断）；不支持时回退整页跳转
            if (window.__pjaxNavigate) {
                window.__pjaxNavigate(new URL(urlWithParam, location.href).href, true);
            } else if (document.startViewTransition) {
                document.documentElement.classList.add('fh-transition-dissolve');

                document.startViewTransition(() => {
                    window.location.href = urlWithParam;
                }).finished.then(() => {
                    document.documentElement.classList.remove('fh-transition-dissolve');
                }).catch(() => {
                    document.documentElement.classList.remove('fh-transition-dissolve');
                });
            } else {
                setTimeout(() => {
                    window.location.href = urlWithParam;
                }, 10);
            }
        });
    });
}

/**
 * 顶部导航悬浮子菜单
 * 子页面清单集中在这里维护，各页面不用重复写 HTML；
 * 桌面端鼠标悬浮或键盘聚焦时由 CSS 展开，≤950px 不显示
 */
const NAV_SUBMENUS = {
    'index.html': [
        ['最新创作', 'index.html#latest'],
        ['快速导航', 'index.html#quick-nav'],
        ['精选作品', 'index.html#featured'],
        ['联系我', 'index.html#contact-section']
    ],
    'about.html': [
        ['成长经历', 'about-growth.html'],
        ['职业经历', 'about-career.html'],
        ['荣誉证书', 'about-honors.html'],
        ['兴趣爱好', 'about-interests.html'],
        ['家庭生活', 'about-family.html'],
        ['收集簿', 'about-collection.html']
    ],
    'creation.html': [
        ['随想碎碎念', 'creation-thoughts.html'],
        ['生活碎碎拍', 'creation-moments.html'],
        ['观影笔记', 'creation-movies.html'],
        ['读书笔记', 'creation-reading.html'],
        ['视频作品', 'creation-videos.html'],
        ['经典语录', 'creation-quotes.html'],
        ['干货分享', 'creation-articles.html']
    ],
    'resources.html': [
        ['免费资源', 'resources-free.html'],
        ['开源项目', 'resources-opensource.html'],
        ['付费资源', 'resources-paid.html'],
        ['友情链接', 'resources-links.html'],
        ['个人项目', 'resources-projects.html'],
        ['实用工具', 'resources-tools.html']
    ],
    'site-info.html': [
        ['更新日志', 'site-info-changelog.html'],
        ['订阅服务', 'site-info-subscribe.html'],
        ['合规声明', 'site-info-compliance.html']
    ]
};

function initNavDropdowns() {
    const currentFile = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-menu .nav-item').forEach(function (li) {
        if (li.dataset.dropdownReady === '1') return;   // PJAX 换页后避免重复生成
        const link = li.querySelector('.nav-link');
        if (!link) return;

        const subs = NAV_SUBMENUS[link.getAttribute('href')];
        if (!subs) return;

        li.dataset.dropdownReady = '1';
        li.classList.add('has-dropdown');

        const panel = document.createElement('div');
        panel.className = 'nav-dropdown';
        panel.innerHTML = subs.map(function (sub) {
            const active = sub[1] === currentFile ? ' active' : '';
            return '<a class="nav-dropdown-link' + active + '" href="' + sub[1] + '">' + sub[0] + '</a>';
        }).join('');
        li.appendChild(panel);

        // 首页下拉项指向页内板块：同页点击时平滑滚动，不走 PJAX 重新加载整页
        panel.addEventListener('click', function (e) {
            const a = e.target.closest('a[href]');
            if (!a) return;
            const target = new URL(a.getAttribute('href'), location.href);
            if (target.pathname !== location.pathname || !target.hash) return;
            const el = document.getElementById(target.hash.slice(1));
            if (!el) return;
            e.preventDefault();
            const header = document.querySelector('.header');
            const headerH = header ? header.offsetHeight : 48;
            smoothScrollTo(window.scrollY + el.getBoundingClientRect().top - headerH - 20, 400);
            history.pushState(history.state, '', target.hash);
            if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        });
    });
}

/**
 * 把导航栏实际高度写入 CSS 变量 --header-h
 * 导航在窄屏会折成两行，高度不再是固定 48px；内容区用它计算顶部内边距，避免被遮挡
 */
function initHeaderOffset() {
    const header = document.querySelector('.header');
    if (!header) return;

    const sync = function() {
        const h = Math.round(header.getBoundingClientRect().height);
        document.documentElement.style.setProperty('--header-h', h + 'px');
    };

    sync();

    if (!window.__headerOffsetBound) {
        window.__headerOffsetBound = true;
        window.addEventListener('resize', function() {
            const hd = document.querySelector('.header');
            if (hd) document.documentElement.style.setProperty('--header-h', Math.round(hd.getBoundingClientRect().height) + 'px');
        });
        // 字体加载完成后高度可能变化
        window.addEventListener('load', sync);
    }
}

/**
 * ============================================
 * 底部悬浮操作栏
 * 把「返回上一级」「返回顶部」两个按钮移入同一个底部居中悬浮栏，
 * 不占布局空间，两者宽度与样式统一（返回顶部文案：↑ 返回顶部）
 * ============================================
 */
function initBackToTop() {
    const backToTopBtn = document.getElementById('backToTop');

    if (!backToTopBtn) return;

    // 文案：↑ 返回顶部，与「← 返回 关于我」对称
    backToTopBtn.innerHTML = '<span class="bp-text">↑ 返回</span><span class="bp-accent">顶部</span>';

    // 先取出两个按钮，避免下面的重建把它们一起移除
    const backToParentBtn = document.getElementById('backToParent');

    // 重建底部居中悬浮栏：居中逻辑只写一次，两个按钮共用
    const oldBar = document.querySelector('.bottom-bar');
    if (oldBar) oldBar.remove();

    const bottomBar = document.createElement('div');
    bottomBar.className = 'bottom-bar';
    document.body.appendChild(bottomBar);

    // 顺序：返回上一级 在左，返回顶部 在右
    if (backToParentBtn) bottomBar.appendChild(backToParentBtn);
    bottomBar.appendChild(backToTopBtn);

    if (backToTopBtn.dataset.bttInit !== 'yes') {
        backToTopBtn.dataset.bttInit = 'yes';
        backToTopBtn.addEventListener('click', function() {
            smoothScrollTo(0, 400);
        });
    }
}

/**
 * ============================================
 * 返回上一级按钮功能
 * 文案：← 返回 关于我（按钮由 initBackToTop 统一移入底部悬浮栏 .bottom-bar）
 * 父级文件名取自按钮原有的内联 onclick="goToParent('父级.html')"
 * ============================================
 */
function initBackToParent() {
    const backToParentBtn = document.getElementById('backToParent');

    if (!backToParentBtn) return;

    // 父级页面 → 中文名映射
    const parentNames = {
        'about.html': '关于我',
        'creation.html': '内容创作',
        'resources.html': '服务中心',
        'site-info.html': '站点信息'
    };

    // 从内联 onclick 中解析父级文件名（如 goToParent('about.html')）
    const onclickAttr = backToParentBtn.getAttribute('onclick') || '';
    const matched = onclickAttr.match(/goToParent\(\s*['"]([^'"]+)['"]\s*\)/);
    const parentPage = matched ? matched[1] : '';
    const parentName = parentNames[parentPage] || '上一级';

    // 改写成悬浮胶囊文案，并移除内联 onclick（避免与下方监听重复导航）
    backToParentBtn.innerHTML =
        '<span class="bp-text">← 返回</span><span class="bp-accent">' + parentName + '</span>';
    backToParentBtn.title = '返回' + parentName;
    backToParentBtn.removeAttribute('onclick');

    if (backToParentBtn.dataset.bpInit !== 'yes') {
        backToParentBtn.dataset.bpInit = 'yes';
        backToParentBtn.addEventListener('click', function (e) {
            e.preventDefault();
            goToParent(parentPage);
        });
    }
}

/**
 * ============================================
 * 直接跳到父页面
 * 用于返回上一级按钮
 * ============================================
 */
function goToParent(parentPage) {
    if (parentPage) {
        if (window.__pjaxNavigate) { window.__pjaxNavigate(new URL(parentPage, location.href).href, true); }
        else { window.location.href = parentPage; }
    } else {
        window.history.back();
    }
}

/**
 * ============================================
 * 滚动到页面顶部
 * 用于返回顶部按钮
 * ============================================
 */
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ============================================
// 家庭生活弹窗交互逻辑 (v0.3.5)
// ============================================

const familyData = {
    'me': {
        title: '👨‍💻 薛大侠',
        subtitle: '网站作者 · 热爱生活与技术',
        birth: '🐣 出生于199X年',
        status: '💪 现役',
        story: '大家好，我是本站作者 XueXue！\n我是一名标准的斜杠青年，对生活始终保有热忱，兴趣涉猎很广。工作之外，我爱打乒乓球，闲暇时看电影、玩游戏、照料宠物；也痴迷科学与技术，总忍不住动手折腾各类技术项目。这个网站是属于我的一方小天地，用来随手记录生活碎片、所思所想，存放所有热爱与探索。',
        memories: [
            '小时候梦想成为天文学家，参加天文学奥林匹克竞赛。',
            '大学开始接触计算机科学与技术，喜欢探索软硬件与编程。',
            '主业在大国企干金融，但还喜欢各类演艺事业。',
            '决定打造这个个人网站，成为自己的永久记录和展示平台。'
        ]
    },
    'mom': {
        title: '🥰 妈妈',
        subtitle: '亲切热情的家庭主妇',
        birth: '出生于196X年',
        status: '❤️ 健在',
        story: '妈妈是家里的核心C位，她用无尽的爱和关怀守护着家庭。\n妈妈技能树两大王牌技能：厨艺与牌技。厨艺方面堪称中国民间食神，总是能创造并烹饪出绝美的佳肴美馔，烧出可称之为惊天地泣鬼神的绝顶菜式。社交版局这块更是高手，凭借过人的口才，把整个小区一众中年好友集结起来，牌局常年不断。\n妈妈还是我个人成长和个人事业之路上最坚实的后盾！感谢她一直以来的付出和支持！',
        memories: [
            '小时候经常带我吃麦当劳奖励我。',
            '给我做世界上最好吃的菜“豆苗水煮肉”。',
            '小时候陪我玩奥特曼打怪兽，她当怪兽。',
            '支持我的梦想，在我低迷时给予鼓励。'
        ]
    },
    'dad': {
        title: '👨‍💼 爸爸',
        subtitle: '聪明绝顶的劳动帅哥',
        birth: '出生于196X年',
        status: '❤️ 健在',
        story: '爸爸是家里的妥妥的智力担当。\n身为小区里的乒乓球队队长，有着高深莫测的技术水平，传说在巅峰时期可以在脑海中和瓦尔德内尔对战，打得有来有回。除了乒乓球，他的围棋功底同样厉害。\n至于我身上这点幽默细胞，大概率遗传自爸爸。',
        memories: [
            '给我过生日买游戏机带我放风筝',
            '小时候带我爬香山',
            '参加街道大型乒乓球赛，打出了风采',
            '曾经上过报纸，报道北京油价问题'
        ]
    },
    'hamster-haohao': {
        title: '🐹 耗耗',
        subtitle: '仓鼠 · 已去吱星',
        birth: '🐣 出生于2022年8月',
        status: '💔 2023年11月去世',
        images: [
            { src: 'images/family/family-haohao1.jpg', caption: '刚到家那几天，总把木屑堆当堡垒，躲在里面偷偷打量这个世界。' },
            { src: 'images/family/family-haohao2.jpg', caption: '天一冷就把自己埋进棉花窝，只露出一双黑亮的眼睛。' },
            { src: 'images/family/family-haohao3.jpg', caption: '夜里跑轮跑得最欢，白天干脆瘫在轮子里睡回笼觉。' }
        ],
        story: '小耗耗是一只紫仓仓鼠，也是我的第一只宠物。\n捧在手心软乎乎的，活像一小团糯米团子。我们给它安排了超大鼠笼别墅加豪华跑轮，小家伙每天乐此不疲，在里面不停"健身"。\n性格温顺安静，一点不闹腾。很感谢小耗耗，陪我走过了448天。',
        memories: [
            '第一次带回家时只有鸡蛋大小',
            '喜欢把食物塞到腮帮子藏起来',
            '一次也没听它叫唤过',
            '冬天喜欢钻到窝窝里睡觉',
        ]
    },
    'hamster-maodou': {
        title: '🐹 毛豆',
        subtitle: '仓鼠 · 已去吱星',
        birth: '🐣 出生于2023年11月',
        status: '💔 2025年10月去世',
        images: [
            { src: 'images/family/family-maodou1.jpg', caption: '刚到家的毛豆，缩在跑轮底下的木屑堆里，怯生生地打量新家。' },
            { src: 'images/family/family-maodou2.jpg', caption: '混熟之后最爱爬上笼顶，趴着巡视自己的小领地。' },
            { src: 'images/family/family-maodou3.jpg', caption: '一听见动静就站起来扒住栏杆，满脸写着「有吃的吗」。' },
            { src: 'images/family/family-maodou4.jpg', caption: '被捧在手心也毫不认生，摊成一条鼠饼随便看。' },
            { src: 'images/family/family-maodou5.jpg', caption: '最爱窝在腿上，被一只手轻轻罩着就特别安心。' },
            { src: 'images/family/family-maodou6.jpg', caption: '垫张纸巾就能乖乖趴着，摸头也不躲。' }
        ],
        story: '毛豆，是耗耗离开之后，家里迎来的第二只仓鼠 —— 一只浅棕与白毛相间的金丝熊。它顺利继承了耗耗留下的豪华鼠笼别墅与大号跑轮。小家伙最爱到处攀爬探索，一举一动都软萌可爱。',
        memories: [
            '长得真的很像一只小熊',
            '非常有活力，能吃能睡',
            '摸起来手感非常好'
        ]
    },
    'cat-caidou': {
        title: '🐱 彩豆',
        subtitle: '猫咪 · 现役',
        birth: '🐣 出生于2025年',
        status: '❤️ 健康活泼',
        images: [
            { src: 'images/family/family-caidou1.jpg', caption: '到家第一天，还待在运输小笼里，就已经睁着圆眼睛到处看了。' },
            { src: 'images/family/family-caidou2.jpg', caption: '被轻轻托起来也不挣扎，一双灰蓝色眼睛好奇地打量。' },
            { src: 'images/family/family-caidou3.jpg', caption: '熟悉新环境后，最爱蜷在软乎乎的地方歪头看人。' },
            { src: 'images/family/family-caidou4.jpg', caption: '困了就睡进小窝，脑袋搭在窝沿上，怎么拍都不醒。' }
        ],
        story: '彩豆是我现在的宠物，一只虎斑串串小猫咪。2025 年国庆，我们在延庆永宁古城的地摊上，花100元把它带回了家。刚来的时候才一个多月，小小的一团，萌得不行。如今已经长成一只颜值出众的大猫咪，一双蓝眼睛格外帅气。小家伙最大的特点就是嘴馋，日常主线任务：啃零食、睡大觉，兴致来了就在屋里疯跑。作为家里的小少爷，全家都宠着它，给我们的生活添了好多欢乐。',
        memories: [
            '买回来5天就生病了，误以为是星期猫',
            '家里玩具十几种每天换样玩',
            '大夜里会跳到我身上求零食吃',
            '开饭时间总想跑上饭桌',
            '喜欢抓小鸟但从没抓到过'
        ]
    }
};

function initFamilyModal() {
    const cards = document.querySelectorAll('.family-card');
    const overlay = document.getElementById('familyModalOverlay');
    const closeBtn = document.getElementById('familyModalClose');
    
    if (!cards.length || !overlay || !closeBtn) return;
    
    const modal = document.getElementById('familyModal');
    const modalImg = document.getElementById('modalImg');
    const modalTitle = document.getElementById('modalTitle');
    const modalSubtitle = document.getElementById('modalSubtitle');
    const modalBirth = document.getElementById('modalBirth');
    const modalStatus = document.getElementById('modalStatus');
    const modalStory = document.getElementById('modalStory');
    const modalMemories = document.getElementById('modalMemories');

    cards.forEach(card => {
        card.addEventListener('click', function() {
            const memberId = this.getAttribute('data-member');
            const data = familyData[memberId];
            
            if (!data) return;

            // 图片：多图走画廊，单图走大图，都没有则隐藏
            const imgWrap = modalImg.closest('.family-modal-img');
            const gallery = document.getElementById('modalGallery');
            if (data.images && data.images.length) {
                imgWrap.style.display = 'none';
                modalImg.onerror = null;
                modalImg.removeAttribute('src');
                gallery.style.display = '';
                gallery.innerHTML = data.images.map(item =>
                    `<figure><img loading="lazy" src="${item.src}" alt="${item.caption}"><figcaption>${item.caption}</figcaption></figure>`
                ).join('');
            } else if (data.image) {
                gallery.style.display = 'none';
                gallery.innerHTML = '';
                imgWrap.style.display = '';
                modalImg.onerror = function() {
                    this.src = data.fallbackImage;
                };
                modalImg.src = data.image;
            } else {
                gallery.style.display = 'none';
                gallery.innerHTML = '';
                modalImg.onerror = null;
                modalImg.removeAttribute('src');
                imgWrap.style.display = 'none';
            }
            modalTitle.textContent = data.title;
            modalSubtitle.textContent = data.subtitle;
            modalBirth.textContent = data.birth;
            modalStatus.textContent = data.status;
            modalStory.textContent = data.story;
            
            modalMemories.innerHTML = '';
            data.memories.forEach(memory => {
                const li = document.createElement('li');
                li.textContent = memory;
                modalMemories.appendChild(li);
            });

            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    function closeModal() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            closeModal();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closeModal();
        }
    });
}

// ============================================
// 电影详情弹窗交互逻辑 (v0.3.5)
// ============================================

const movieData = {
    'terminator2': {
        title: '🎬 终结者2：审判日',
        subtitle: 'Terminator 2: Judgment Day',
        image: 'images/movies/movie-Terminator 2-2.png',
        fallbackImage: 'images/movies/movie-Terminator 2-1.png',
        meta: [
            '🎥 1991',
            '🎬导演：詹姆斯·卡梅隆',
            '✍️编剧：詹姆斯·卡梅隆 / 小威廉·威谢尔',
            { text: '🎭主演：阿诺·施瓦辛格 / 琳达·汉密尔顿 / 爱德华·福隆 / 罗伯特·帕特里克', wide: true },
            '📍地区：美国',
            '🗣️语言：英语',
            '📁类型：动作/科幻',
            '⭐评分：豆瓣8.8'
        ],
        summary: '未来的人工智能“天网”派出液态金属机器人T-1000回到过去，追杀少年约翰·康纳；人类抵抗军则派回经过重新编程的T-800保护他。面对几乎不可摧毁的敌人，约翰、母亲莎拉与T-800并肩逃亡，并试图阻止“审判日”降临。',
        thoughts: [
            `“终结者”是我最爱的科幻片系列，其中《终结者2》又是整个系列中我最喜欢的一部。它打破了“首作出彩、续作毁经典”的惯常规律。它也是我看过的最早一部以“人工智能在未来脱离人类掌控、与人类发动全面战争”为题材的电影；同时影片还融入了时空穿越元素，如此新奇的设定给幼年的我带来了极大的震撼。`,
            `《终结者2》的成功，首先在于出色的特效，作为一部上世纪90年代初的电影，片中使用了大量酷炫且富有想象力的电脑特效，比如T-1000机器人的液态金属变身，令人叹为观止。动作层面，影片有追车戏、肉搏战、枪战等密集的打斗，一场接着一场，令人精神紧绷，看完大呼过瘾。影片的叙事节奏也很好，没有一句废话，战斗与计谋环节衔接连贯，剧情展现完整且合理；两大机器人登场后，观众甚至一时分不清谁是正派、谁是反派，悬念感十足。此外，“未来科技战士保卫地球”的设定也相当超前。`,
            `演技方面，四位主角的饰演都非常出色，爱德华（少年约翰）的情感真挚不做作；施瓦辛格（T-800）与帕特里克（T-1000）的动作戏都很精彩，帕特里克甚至在拍戏时刻意练出了奔跑时不张嘴呼吸的姿态，以此贴近机器人的状态，十分专业。琳达（莎拉·康纳）的表演张力十足，把历经磨难、坚韧果敢的母亲形象刻画得淋漓尽致。`,
            `在影片传达的精神上，我认为它体现了<span class="review-highlight">永不放弃希望</span>这一主旨。虽然这个题材在励志电影中已被反复使用，但我看完仍很受鼓舞：面对敌人压倒性的实力，正派人物屡遭挫折却始终不曾退缩。T-800身负重创，开启备用能源再度起身迎战，这份永不服输的意志，最终帮助众人成功战胜了敌人。`,
            `影片的感情戏主要围绕小约翰与T-800机器人展开，T-800原本只受程序控制、不懂人心，但在与小约翰并肩战斗的过程中，它逐渐理解了人类的情感，从单纯的杀戮机器转变为一个具有一定人性和自我意识的存在。最终在自毁之前，他说出了那句<span class="review-highlight">"I know now why you cry, but it's something I can never do."</span>，随后留下经典的“竖大拇指”镜头来鼓励小约翰。小约翰起初只把它当自己的“属下”或“工具”，而在日常相处中，逐渐对T-800形成了父亲般的依赖；结尾他大哭着不舍得T-800离开的情景，让我很受触动。另一条感情线是康纳与小约翰的母子线，母亲为了保护儿子想尽了办法，同样动人。影片幸好没有设置浮夸的爱情线——每逢大片里男女主角非要谈恋爱，我往往就看不下去了。`,
            `跨越近四十年，《终结者2》依旧是科幻动作片中难以超越的标杆。既有震撼的视听场面，又藏着温暖厚重的内核，每次重温都能收获新的感动。`
        ],
        signature: 'XueXue<br>2026年12月20日'
    },
    'interstellar': {
        title: '🎬 当幸福来敲门',
        subtitle: 'The Pursuit of Happyness',
        image: 'images/movies/movie-the pursuit of happyness2.jpg',
        fallbackImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=movie%20poster%20the%20pursuit%20of%20happyness%20inspirational%20drama%20vertical%20professional&image_size=portrait_2_3',
        meta: ['🎥 2006', '🎬导演：加布里埃莱·穆奇诺', '✍️编剧：斯蒂夫·康拉德','🎭主演：威尔·史密斯', '📍地区：美国', '🗣️语言：英语','📁类型：剧情/家庭/传记', '⭐评分：豆瓣9.4 / 个人7'],
        summary: '影片改编自真实故事，讲述了一位父亲在经历事业失败、婚姻破裂后，依然不放弃希望，带着儿子在逆境中拼搏奋斗，最终获得成功的感人故事。克里斯·加德纳用自己的坚持和努力，诠释了什么是真正的父爱和梦想。',
        thoughts: [
            '这部电影根据真实故事改编，讲述了主人公克里斯在事业受挫、妻子离去、无家可归的人生绝境中，独自抚养儿子，咬牙拼搏，最终入职证券公司，扭转人生的励志故事。多数观众将影片内核简单归为坚持、努力与梦想，认为只要不懈奋斗就能收获成功。但在我看来，影片实际传递的核心主旨是<span class="review-highlight">"是金子总能发光"</span>，克里斯的逆袭绝非单纯努力的结果。过人的天分，才是他突破困境、收获成功的核心关键。',
            '影片多处细节，直白地展现了克里斯远超常人的天赋和智商，这是普通人难以复刻的优势。初次接触魔方时，他仅凭妻子的简单规则讲解，无任何专业教程，便依靠极强的推理能力和空间想象力，短时间内自行摸索出还原方法。后续在出租车内，他快速完整地还原魔方，凭借这份亮眼的能力惊艳了证券公司高管，为他赢得了宝贵的面试机会。若无这份天赋，他的求职简历会淹没在海量文件中，像废纸一样被扔进垃圾桶，根本没有展露自我的可能。',
            '不止于此，克里斯的学霸特质贯穿始终。影片提到，他年少时就能快速吃透整本数学课本；拥有超强的瞬时记忆力，能秒记很长的电话号码；学生时代和参军时成绩都是第一名；在人生最窘迫的阶段，他一边奔波售卖扫描仪，一边安顿居所，照顾年幼的儿子，只能挤占碎片化的深夜时间备考证券公司岗位，却依旧能轻松完成考试、脱颖而出。足以可见，他成功的根基，是与生俱来的过人天分。',
            '我从不否认努力与坚持的价值，影片传递的永不言弃、守护梦想的信念，依旧值得每个人学习。片中有一句台词：<span class="review-highlight">"Don\'t ever let somebody tell you… you can\'t do something. You got a dream, you gotta protect it."</span> 它是克里斯人生的真实写照。绝境之中，他没有像普通人一样沉沦颓废，而是始终坚守希望，负重前行，强大的心智韧性为他的成功保驾护航。但不可忽视的是，世间身处逆境、努力拼搏的人数不胜数，却极少有人能像他一样逆风翻盘。',
            '<span class="review-highlight">究其根本，努力是人人可践行的常态，而天分是稀缺的核心壁垒。</span>克里斯的坚持固然可贵，但真正让他抓住机遇、突破阶层的，是他过人的头脑。正是因为他本身是"金子"，拥有亮眼的天赋底色，日复一日的坚持才有了落地生根、开花结果的可能。同时，奋斗与梦想同样不可或缺，这份坚守与努力打磨了他的天赋，抵御了苦难。天赋为成功铺路，努力为天赋赋能，二者相融，终让微光成炬。'
        ],
        signature: 'XueXue<br>2026年8月28日'
    },
    'parasite': {
        title: '🎬 寄生虫',
        subtitle: 'Parasite',
        image: 'images/movie-parasite.jpg',
        fallbackImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=parasite%20movie%20poster%20dark%20thriller%20social%20commentary%20korean%20cinema%20vertical&image_size=portrait_2_3',
        meta: ['🎥 2019', '🎬 奉俊昊', '📍 韩国', '📁 剧情/惊悚/黑色幽默', '⭐ 豆瓣9.0 / 个人8'],
        summary: '一个贫穷的家庭通过精心策划，逐步渗透到富裕家庭的生活中，两个家庭的命运由此交织在一起。随着剧情的发展，一场意外让原本平静的伪装逐渐崩塌，揭示了阶层差异背后的残酷现实。',
        thoughts: '奉俊昊用黑色幽默解构了阶级差异这个沉重的话题。电影前半段让你笑，后半段让你惊，最后让你深思。那个雨夜的蒙太奇镜头，将贫富差距具象化到了令人窒息的程度。地下室的设计堪称神来之笔，它不仅仅是一个物理空间，更是社会底层的隐喻。电影没有给出答案，却留下了无尽的思考——我们真的能摆脱自己的出身吗？'
    },
    'soul': {
        title: '🎬 心灵奇旅',
        subtitle: 'Soul',
        image: 'images/movie-spirited.jpg',
        fallbackImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=soul%20disney%20pixar%20movie%20poster%20jazz%20music%20spiritual%20inspirational%20vertical&image_size=portrait_2_3',
        meta: ['🎥 2020', '🎬 彼特·道格特', '📍 美国', '📁 动画/奇幻/音乐', '⭐ 豆瓣8.7 / 个人9'],
        summary: '梦想成为爵士钢琴家的乔伊意外来到灵魂世界，在寻找重返地球之路的过程中，他遇到了一个渴望体验生活的灵魂22。两人结伴同行，在这段旅程中重新审视了生命的意义和人生的价值。',
        thoughts: '这是一部温暖到骨子里的电影。它告诉我们，生命的火花不在于宏大的梦想，而在于那些平凡而美好的瞬间——一片飘落的树叶、一口美味的披萨、一次与陌生人的微笑。乔伊的故事让我反思：我们常常为了所谓的"目标"而忽略了身边的美好，却忘记了生活本身就是目的。电影的音乐也非常出色，爵士乐的灵动与灵魂世界的奇幻完美融合，每一首曲子都触动人心。'
    }
};

function initMovieModal() {
    const cards = document.querySelectorAll('.movie-card-item');
    const overlay = document.getElementById('movieModalOverlay');
    const closeBtn = document.getElementById('movieModalClose');
    
    if (!cards.length || !overlay || !closeBtn) return;
    
    const modal = document.getElementById('movieModal');
    const modalImg = document.getElementById('movieModalImg');
    const modalTitle = document.getElementById('movieModalTitle');
    const modalMeta = document.getElementById('movieModalMeta');
    const modalSummary = document.getElementById('movieModalSummary');
    const modalThoughts = document.getElementById('movieModalThoughts');

    cards.forEach(card => {
        card.addEventListener('click', function() {
            const movieId = this.getAttribute('data-movie');
            // 读书笔记页与观影笔记页共用此弹窗：优先按书籍查，未命中再按影片查
            const data = (typeof bookData !== 'undefined' && bookData[movieId])
                ? bookData[movieId]
                : movieData[movieId];
            
            if (!data) return;

            // 设置海报
            modalImg.src = data.image;
            modalImg.onerror = function() {
                this.src = data.fallbackImage;
            };
            
            // 设置标题
            modalTitle.innerHTML = `${data.title} <span class="movie-modal-subtitle">${data.subtitle}</span>`;
            
            // 设置元信息（字符串为普通标签，{ text, wide } 为整行宽标签）
            modalMeta.innerHTML = data.meta.map(item => {
                if (item && typeof item === 'object') {
                    return `<span class="meta-wide">${item.text}</span>`;
                }
                return `<span>${item}</span>`;
            }).join('');
            
            // 设置内容
            modalSummary.textContent = data.summary;
            if (Array.isArray(data.thoughts)) {
                modalThoughts.innerHTML = data.thoughts.map(p => `<p>${p}</p>`).join('');
            } else {
                modalThoughts.textContent = data.thoughts;
            }
            if (data.signature) {
                const sig = document.createElement('p');
                sig.className = 'movie-modal-signature';
                sig.innerHTML = `—— ${data.signature}`;
                modalThoughts.appendChild(sig);
            }

            // 显示弹窗
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    function closeModal() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            closeModal();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closeModal();
        }
    });
}

// ============================================
// 兴趣特长弹窗交互逻辑 (v0.3.8)
// ============================================

const interestData = {
    'music': {
        title: '🎵 口琴',
        category: '音乐',
        layout: 'split',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=harmonica%20music%20instrument%20artistic%20dark%20background&image_size=portrait_4_3',
        experienceTitle: '📝 我的口琴之路',
        honorsTitle: '🎤 舞台与教学经历',
        thoughtsTitle: '💭 个人感想',
        experience: ['我最初对口琴心生向往，是被经典作品中的演奏场景深深打动。《肖申克的救赎》中的瑞德和《数码宝贝》中阿和的吹奏片段让我心生憧憬，也由此萌生了学习口琴这门乐器的想法。',
                     '我真正开启口琴学习之路是在十八岁成人礼，爸爸将一支蓝调口琴作为生日礼物赠予我，自此我正式踏上自学口琴的旅程。初期，我依托网络教程与学习资料自主钻研、反复练习，夯实基础演奏技巧。进入大学后，我有幸加入学校口琴社团，几年里与一众爱好者深入交流并精进技艺，日积月累下逐步成长为社团骨干成员。在校期间，我们不仅参与各类校园舞台演出、户外路演，还开设口琴教学课程，陆续带教了一批又一批的口琴学习者。我们还策划并举办了口琴专场音乐会，积累了充足的演奏与活动组织经验。',
                     '大学毕业后，社团成员各奔东西，我重新回归独立练习、自主钻研的状态。步入职场以来，我始终保持日常练琴的习惯，坚持深耕热爱，多年来持续登台公司年会表演。我还经常开展户外路演活动，在不同场景打磨演奏功底，积累舞台经验。在长期的演奏实践与教学积累中，我不断复盘打磨、优化教学逻辑，沉淀出一套实操性强、适合零基础新手的口琴教学体系，目前也面向社会开展口琴教学工作，传递口琴音乐的温暖与魅力。'
                    ],
        honors: [
            '演出 · 北京科技大学"夏日琴怀"口琴专场音乐会表演、"吾肆放歌"演出表演、学院毕业晚会表演',
            '演出 · 对外经济贸易大学学院毕业晚会表演',
            '演出 · 企业部门年会表演人',
            '演出 · 国资单位520、七夕节大型联谊会口琴表演嘉宾',
            '教学 · 北京科技大学口琴授课教师',
            '教学 · 北京大学医学部口琴授课教师',
            '教学 · 薛薛口琴班主讲教师'
        ],
        thoughts: [
            '口琴音色富有感染力，性价比高、新手友好、便携易带，可收纳于口袋随身演奏。',
            '欢迎更多的朋友能够感受口琴的魅力，一同感受吹奏的乐趣。',
            '我的口琴课程：10节课针对新手友好的半音阶口琴教学，让你能完整演奏自己喜欢的歌曲，详情见付费服务专栏。'
        ]
    },
    'sports-pingpong': {
        title: '🏓 乒乓球',
        category: '运动',
        layout: 'split',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ping%20pong%20table%20tennis%20sports%20dynamic%20dark%20background&image_size=portrait_4_3',
        experienceTitle: '📝 我的乒乓球经历',
        honorsTitle: '🏆 获奖情况',
        experience: [
            '我与乒乓球的缘份始于十岁那年。当时爸爸给我报名了学校的乒乓球兴趣班，每周一节课。仅仅一学期的时间，我的球技便脱颖而出，稳居兴趣班顶尖水平。为帮助我精进球技，家人花钱支持我参加暑期训练。我日复一日地跟随教练系统训练，球技飞速进步，很快便跻身全校最强选手之一，也获得了代表学校外出参赛的宝贵机会。',
            '小升初阶段，我暂停了乒乓球的系统化训练。复盘这段经历，我停下专业训练主要有三方面原因。首先，专业队选手大多五岁左右便开启全职系统化训练，我十岁才起步学习，早已错过职业发展黄金窗口期，即便有一定天赋，也很难成长为高水平专业运动员。其次，我的学业成绩始终名列前茅，顺利考入市重点中学，后续又免试保送市重点高中。随着学段升高，课业压力持续增大，加之乒乓球专业训练耗时耗财，所以我和家人选择专注学业发展，放弃体育专项路线。最后，中学阶段校内鲜有与我水平相当的球友，缺少了切磋交流的氛围与动力。',
            '不过乒乓球从未淡出我的生活，求学的各个阶段一直都有好同学陪我打球，相伴挥拍的时光轻松又治愈，成为我求学路上珍贵的乐趣。进入大学、参加工作后，乒乓球依旧是我最核心的爱好之一。如今我长期保持规律训练的习惯，积极参加各类业余赛事，曾在校级比赛及社会业余乒乓球赛事中斩获荣誉和奖项。我始终自称是一名"业余运动员"，我认为运动员的核心从来不是专业身份与职业头衔，而是敢于站在赛场上全力以赴的态度，这份热爱与坚守足以让每一位爱好者成为自己赛场上的运动员。'
        ],
        honors: [
            '校级学院团体赛亚军',
            '童祥乒乓球U1500组亚军'
        ]
    },
    'sports-rope': {
        title: '🪢 跳绳',
        category: '运动',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=jumping%20rope%20fitness%20exercise%20dynamic%20dark%20background&image_size=portrait_4_3',
        experience: '从小学开始练习跳绳，曾经达到每分钟200+的成绩。跳绳是一项简单而有效的运动，不需要场地，随时可以开始。',
        honors: ['校运会跳绳比赛冠军', '一分钟跳绳200+', '学会多种花式跳法'],
        thoughts: '跳绳看似简单，实则需要很好的协调性和耐力。每次跳绳都是一次自我挑战，当我突破自己的记录时，那种成就感是无法形容的。'
    },
    'sports-soccer': {
        title: '⚽ 足球',
        category: '运动',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=soccer%20football%20sports%20dynamic%20dark%20background&image_size=portrait_4_3',
        experience: '热爱足球运动，喜欢踢前锋位置。从中学开始参加校足球队，享受在绿茵场上奔跑的感觉。',
        honors: ['校足球联赛最佳射手', '带领班级获得亚军', '参加业余足球联赛'],
        thoughts: '足球是一项团队运动，它教会我合作和拼搏。在球场上，每个人都有自己的角色，只有团结一心才能赢得比赛。足球让我感受到了团队的力量和胜利的喜悦。'
    },
    'performance-host': {
        title: '🎤 主持人',
        category: '表演',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=host%20emcee%20presentation%20stage%20professional%20dark%20background&image_size=portrait_4_3',
        experience: '大学期间担任校学生会主持人，主持过多场大型活动和晚会。从紧张到从容，逐渐爱上了站在舞台上的感觉。',
        honors: ['校级优秀主持人', '主持过10+场大型活动', '获得演讲比赛三等奖'],
        thoughts: '主持是一种挑战，也是一种享受。当我站在舞台中央，面对台下数百观众时，那种紧张和兴奋交织的感觉让人着迷。主持让我变得更加自信和善于表达。'
    },
    'performance-drama': {
        title: '🎭 话剧表演',
        category: '表演',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=theater%20drama%20acting%20stage%20performance%20dark%20background&image_size=portrait_4_3',
        experience: '大学加入话剧社，参演过多部话剧作品。从配角到主角，逐渐体会到表演的魅力和乐趣。',
        honors: ['话剧节最佳男配角提名', '参演3部大型话剧', '担任话剧社副社长'],
        thoughts: '表演是一种艺术，也是一种自我探索。当我扮演不同角色时，我能体验到不同的人生，理解不同的情感。话剧让我更加细腻地感受生活，也让我变得更加开朗和自信。'
    },
    'intellect-cube': {
        title: '🧊 魔方',
        category: '智力',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=rubiks%20cube%20puzzle%20colorful%20brain%20dark%20background&image_size=portrait_4_3',
        experience: '初中开始接触魔方，从入门到速拧，一直保持着浓厚的兴趣。魔方不仅锻炼了我的空间思维能力，也培养了我的耐心和专注力。',
        honors: ['三阶魔方速拧30秒以内', '学会多种高阶魔方', '教会身边朋友玩魔方'],
        thoughts: '魔方是一个神奇的玩具，它看似简单，却蕴含着无穷的变化。当我成功还原一个打乱的魔方时，那种满足感是无法形容的。魔方教会我，任何复杂的问题都可以分解成简单的步骤来解决。'
    },
    'intellect-typing': {
        title: '⌨️ 五笔打字',
        category: '智力',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=keyboard%20typing%20fast%20technology%20dark%20background&image_size=portrait_4_3',
        experience: '大学期间学习五笔打字，经过刻苦练习，达到每分钟120+字的速度。五笔打字不仅提高了我的工作效率，也让我对汉字有了更深的理解。',
        honors: ['五笔打字每分钟120+字', '参加打字比赛获得第三名', '教会多人学习五笔'],
        thoughts: '五笔打字是一项实用的技能，它让我在工作和学习中事半功倍。打字的过程也是一种享受，当手指在键盘上飞舞时，感觉自己像在弹奏一首美妙的曲子。'
    },
    'intellect-maze': {
        title: '🏰 画迷宫',
        category: '智力',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=maze%20puzzle%20art%20drawing%20creative%20dark%20background&image_size=portrait_4_3',
        experience: '从小喜欢画迷宫，从简单到复杂，乐此不疲。画迷宫不仅锻炼了我的空间思维能力，也让我体验到了创造的乐趣。',
        honors: ['创作50+个迷宫作品', '设计过大型迷宫游戏', '作品被朋友收藏'],
        thoughts: '画迷宫是一种创造性的活动，每一个迷宫都是一个独特的世界。当我设计一个迷宫时，我不仅是创造者，也是第一个探险者。迷宫教会我思考和规划，也让我感受到创造的无限可能。'
    },
    'science-nature': {
        title: '🔬 自然科学',
        category: '科学',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=natural%20science%20biology%20microscope%20knowledge%20dark%20background&image_size=portrait_4_3',
        experience: '从小对自然科学充满好奇，喜欢观察动植物，阅读科普书籍。自然科学让我了解了世界的奥秘，也培养了我的探索精神。',
        honors: ['参加科学竞赛获得优秀奖', '阅读200+本科普书籍', '制作过多个科学实验'],
        thoughts: '自然科学是人类认识世界的窗口，它让我明白万物皆有规律。每一次发现都让我感到兴奋和惊叹，这种对未知的好奇和探索，是我前进的动力。'
    },
    'science-astronomy': {
        title: '🌌 天文学',
        category: '科学',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=astronomy%20stars%20universe%20telescope%20cosmos%20dark%20background&image_size=portrait_4_3',
        experience: '对天文学充满热爱，喜欢观察星空，了解宇宙的奥秘。从肉眼观测到使用天文望远镜，逐渐深入了解这个浩瀚的宇宙。',
        honors: ['观测过多次流星雨', '认识100+颗星星', '阅读大量天文学书籍'],
        thoughts: '仰望星空，我感受到自己的渺小，也感受到宇宙的无限可能。天文学让我明白，人类只是宇宙中的一粒尘埃，但我们的智慧却可以探索整个宇宙。这种宏大的视角，让我更加珍惜生活，也更加渴望探索未知。'
    },
    'animal-cat': {
        title: '🐱 猫咪',
        category: '动物',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20cat%20pet%20adorable%20fluffy%20dark%20background&image_size=portrait_4_3',
        experience: '从小喜欢猫咪，家里养过好几只猫。猫咪的优雅、独立和温柔，让我深深着迷。',
        honors: ['养过3只猫咪', '学会给猫咪洗澡剪指甲', '制作猫咪美食'],
        thoughts: '猫咪是一种神奇的动物，它们既有独立的个性，又能给予人温暖的陪伴。和猫咪在一起，我学会了耐心和温柔。它们用自己的方式表达爱，让生活变得更加美好。'
    },
    'animal-pig': {
        title: '🐷 猪',
        category: '动物',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cute%20pig%20animal%20adorable%20pink%20dark%20background&image_size=portrait_4_3',
        experience: '对小猪特别有好感，觉得它们聪明可爱。曾经养过宠物猪，也去过农场接触过真正的猪。',
        honors: ['养过宠物猪', '参观过大型养猪场', '了解猪的智商很高'],
        thoughts: '猪是一种被误解的动物，它们其实非常聪明和可爱。和猪接触后，我发现它们有着丰富的情感和智慧。每一种动物都值得被尊重和爱护，它们都是大自然的精灵。'
    },
    'anime-naruto': {
        title: '🍥 火影忍者',
        category: '动漫',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=naruto%20anime%20ninja%20action%20fantasy%20dark%20background&image_size=portrait_4_3',
        experience: '从初中开始追火影忍者，一直追到完结。这部动漫陪伴我度过了整个青春，也教会了我很多道理。',
        honors: ['完整追完720集', '收集了多本漫画', 'cosplay过漩涡鸣人'],
        thoughts: '火影忍者不仅仅是一部动漫，它是一种精神。鸣人的坚持、佐助的成长、卡卡西的温柔，每一个角色都让我感动。"说到做到，这就是我的忍道！"这句话一直激励着我，让我在面对困难时永不放弃。'
    },
    'anime-bleach': {
        title: '💀 死神',
        category: '动漫',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=bleach%20anime%20soul%20reaper%20action%20dark%20background&image_size=portrait_4_3',
        experience: '大学期间开始看死神，被精彩的战斗和深刻的剧情所吸引。每一场战斗都充满激情，每一个角色都有自己的故事。',
        honors: ['完整追完366集', '收集了全套漫画', '学会了卍解的日语发音'],
        thoughts: '死神教会我，每个人都有自己的使命和责任。一护的守护、露琪亚的坚强、恋次的成长，都让我深受感动。战斗不仅仅是力量的较量，更是信念的对决。这种热血和激情，让我在现实生活中也充满动力。'
    },
    'anime-bluecat': {
        title: '🐱 蓝猫淘气三千问',
        category: '动漫',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=blue%20cat%20cartoon%20anime%20chinese%20classic%20dark%20background&image_size=portrait_4_3',
        experience: '童年的经典动画，陪伴我度过了美好的童年时光。蓝猫淘气三千问以幽默风趣的方式讲述科学知识，让我从小就对科学产生了浓厚的兴趣。',
        honors: ['完整看过500+集', '学会了很多科学知识', '收藏了蓝猫周边'],
        thoughts: '蓝猫淘气三千问不仅仅是一部动画片，它是我童年的启蒙老师。通过这部动画，我学到了很多自然科学知识，培养了对科学的好奇心。每当想起蓝猫和淘气的冒险故事，都会勾起美好的童年回忆。'
    },
    'food-mcdonalds': {
        title: '🍔 麦当劳',
        category: '美食',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=mcdonalds%20food%20burger%20fries%20fast%20food%20dark%20background&image_size=portrait_4_3',
        experience: '从小就喜欢吃麦当劳，它不仅仅是快餐，更是一种生活方式。每次吃到麦当劳都会感到开心和满足，它是我童年最美好的回忆之一。',
        honors: ['吃过100+次麦当劳', '尝试过所有套餐', '收集过麦当劳玩具'],
        thoughts: '麦当劳对我来说不仅仅是食物，它代表着快乐和童年。金黄酥脆的薯条、香气四溢的汉堡、冰凉可口的可乐，这些都是我最爱的味道。每次走进麦当劳，都会让我想起小时候那个无忧无虑的自己。'
    },
    'science-scifi': {
        title: '🚀 科幻',
        category: '科学',
        image: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=sci-fi%20science%20fiction%20futuristic%20spaceship%20dark%20background&image_size=portrait_4_3',
        experience: '对科幻作品有着浓厚的兴趣，喜欢阅读科幻小说、观看科幻电影、玩科幻游戏。科幻作品让我看到了未来的无限可能，也激发了我的想象力和创造力。',
        honors: ['阅读50+本科幻小说', '看过100+部科幻电影', '参与科幻社团活动'],
        thoughts: '科幻是一种思维方式，它让我敢于想象未来，敢于挑战现有的认知。每一部优秀的科幻作品都是一次思想的旅行，让我在虚拟的世界中探索人类的命运和宇宙的奥秘。科幻不仅仅是娱乐，更是对人类未来的思考和探索。'
    }
};

// 渲染段落：字符串渲染为单个 <p>，数组渲染为多个 <p>（支持分段）
function renderInterestParagraphs(el, content) {
    if (Array.isArray(content)) {
        el.innerHTML = content.map(p => `<p>${p}</p>`).join('');
    } else {
        el.innerHTML = `<p>${content}</p>`;
    }
}

// 打开兴趣详情弹窗（全局可用，首页与兴趣页共享）
function openInterestModal(id) {
    const overlay = document.getElementById('interestModalOverlay');
    if (!overlay) return;
    const data = interestData[id];
    if (!data) return;

    const modalImg = document.getElementById('interestModalImg');
    const modalTitle = document.getElementById('interestModalTitle');
    const modalCategory = document.getElementById('interestModalCategory');
    const modalExperience = document.getElementById('interestModalExperience');
    const modalHonors = document.getElementById('interestModalHonors');
    const modalThoughts = document.getElementById('interestModalThoughts');

    // 容器引用：用于 layout 切换时移动区块
    const modalInfo = document.querySelector('.interest-modal-info');
    const modalBottom = document.getElementById('interestModalBottom');
    const honorsBlock = document.getElementById('interestModalHonorsBlock');
    const thoughtsBlock = document.getElementById('interestModalThoughtsBlock');

    if (modalImg) modalImg.src = data.image;
    if (modalTitle) modalTitle.textContent = data.title;
    if (modalCategory) modalCategory.textContent = data.category;
    if (modalExperience) renderInterestParagraphs(modalExperience, data.experience);
    if (modalHonors) modalHonors.innerHTML = data.honors.map(item => `<li>${item}</li>`).join('');
    if (modalThoughts) renderInterestParagraphs(modalThoughts, data.thoughts);

    // 动态设置区块标题（默认值兼容旧数据）
    const experienceTitle = document.getElementById('interestModalExperienceTitle');
    const honorsTitle = document.getElementById('interestModalHonorsTitle');
    const thoughtsTitle = document.getElementById('interestModalThoughtsTitle');
    if (experienceTitle) experienceTitle.textContent = data.experienceTitle || '📝 我的经历';
    if (honorsTitle) honorsTitle.textContent = data.honorsTitle || '🏆 荣誉与经历';
    if (thoughtsTitle) thoughtsTitle.textContent = data.thoughtsTitle || '💭 个人感想';

    // 根据 layout 切换布局：side=全部内容在图片右侧；split（默认）=履历/感想移至下方
    const layout = data.layout || 'split';
    if (layout === 'side') {
        if (modalInfo && honorsBlock && thoughtsBlock) {
            modalInfo.appendChild(honorsBlock);
            modalInfo.appendChild(thoughtsBlock);
        }
        if (modalBottom) modalBottom.style.display = 'none';
    } else {
        if (modalBottom && honorsBlock && thoughtsBlock) {
            modalBottom.appendChild(honorsBlock);
            modalBottom.appendChild(thoughtsBlock);
        }
        if (modalBottom) modalBottom.style.display = '';
    }

    // 隐藏空区块
    if (honorsBlock) honorsBlock.style.display = (data.honors && data.honors.length > 0) ? '' : 'none';
    if (thoughtsBlock) thoughtsBlock.style.display = (data.thoughts && data.thoughts.length > 0) ? '' : 'none';

    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeInterestModal() {
    const overlay = document.getElementById('interestModalOverlay');
    if (!overlay) return;
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function initInterestModal() {
    const cards = document.querySelectorAll('.interest-card');
    const overlay = document.getElementById('interestModalOverlay');
    const closeBtn = document.getElementById('interestModalClose');

    if (!overlay) return;

    cards.forEach(card => {
        card.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            openInterestModal(id);
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeInterestModal);
    overlay.addEventListener('click', function(e) {
        if (e.target === overlay) {
            closeInterestModal();
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && overlay.classList.contains('active')) {
            closeInterestModal();
        }
    });
}

// ============================================
// 全站弹窗统一关闭体验
// 1. ESC 键关闭兜底（覆盖收集簿等原本缺失的弹窗）
// 2. 首次打开弹窗时显示一次操作提示（每会话一次）
// 3. 弹窗底部注入统一的「关闭」按钮
// ============================================
(function() {
    // 弹窗注册表：id 为遮罩/容器元素，panel 为底部按钮要插入的内容面板
    var MODAL_REGISTRY = [
        { id: 'interestModalOverlay', panel: '#interestModal' },
        { id: 'familyModalOverlay',      panel: '#familyModal' },
        { id: 'movieModalOverlay',        panel: '#movieModal' },
        { id: 'homeMovieModalOverlay',    panel: '#homeMovieModal' },
        { id: 'storyModal',               panel: '#storyModalArticle' },
        { id: 'honorModal',               panel: '.honor-modal-content' },
        { id: 'momentModal',              panel: '.moment-modal-content' },
        { id: 'collectionDetail',         panel: function(el) { return el.querySelector('.container'); } }
    ];

    var OVERLAY_CLASSES = '.interest-modal-overlay, .family-modal-overlay, .movie-modal-overlay, ' +
                          '.story-modal, .honor-modal, .moment-modal, .collection-detail';

    // 判断弹窗当前是否可见（统一按 active 类判断，荣誉弹窗也已改用类切换）
    function isVisible(el) {
        return el.classList.contains('active');
    }

    // 通用关闭：优先调用各页面自有的关闭函数（保留其动画/状态逻辑）
    window.__closeModalEl = function(el) {
        if (!el) return;
        if (el.id === 'honorModal' && typeof window.closeHonorModal === 'function') return window.closeHonorModal();
        if (el.id === 'collectionDetail' && typeof window.closeCollectionDetail === 'function') return window.closeCollectionDetail();
        if (el.id === 'interestModalOverlay' && typeof window.closeInterestModal === 'function') return window.closeInterestModal();
        el.classList.remove('active');
        document.body.style.overflow = '';
    };

    // 首次打开时的操作提示（每会话只展示一次）
    function showHintOnce(el) {
        var shown = false;
        try {
            shown = sessionStorage.getItem('modalCloseHintShown') === '1';
        } catch (e) { /* 隐私模式等场景直接放行 */ }
        if (shown || !el.__hint) return;
        try { sessionStorage.setItem('modalCloseHintShown', '1'); } catch (e) {}
        var hint = el.__hint;
        hint.classList.remove('show');
        void hint.offsetWidth; // 重置动画
        hint.classList.add('show');
    }

    function buildHint() {
        var hint = document.createElement('div');
        hint.className = 'modal-close-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.innerHTML = '按 <kbd>ESC</kbd> 或点击空白处关闭';
        hint.addEventListener('animationend', function() {
            hint.classList.remove('show');
        });
        return hint;
    }

    function buildFooter() {
        var footer = document.createElement('div');
        footer.className = 'modal-close-footer';
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'modal-close-btn';
        btn.innerHTML = '✕ 关闭';
        btn.addEventListener('click', function() {
            window.__closeModalEl(btn.closest(OVERLAY_CLASSES));
        });
        footer.appendChild(btn);
        return footer;
    }

    // 确保底部关闭按钮存在（部分弹窗打开时会重写面板 innerHTML，需重新注入）
    function ensureFooter(cfg, el) {
        var panel = typeof cfg.panel === 'function' ? cfg.panel(el) : el.querySelector(cfg.panel);
        if (panel && !panel.querySelector('.modal-close-footer')) {
            panel.appendChild(buildFooter());
        }
    }

    function setupModal(cfg) {
        var el = document.getElementById(cfg.id);
        if (!el || el.__modalEnhanced) return;
        el.__modalEnhanced = true;

        // 操作提示条（挂在遮罩层上，不拦截点击）
        var hint = buildHint();
        el.appendChild(hint);
        el.__hint = hint;

        // 底部关闭按钮（挂在内容面板上）
        ensureFooter(cfg, el);

        // 监听打开状态：首次出现时给提示，并兜底重建可能被 innerHTML 清掉的按钮
        var wasVisible = isVisible(el);
        var observer = new MutationObserver(function() {
            var visible = isVisible(el);
            if (visible && !wasVisible) {
                ensureFooter(cfg, el);
                showHintOnce(el);
            }
            wasVisible = visible;
        });
        observer.observe(el, { attributes: true, attributeFilter: ['class', 'style'] });
    }

    window.initModalEnhancements = function() {
        MODAL_REGISTRY.forEach(setupModal);
    };

    // 全局 ESC 兜底：只在 document 上绑定一次，关闭最上层可见弹窗
    // （与各弹窗自带的 ESC 监听并存，关闭操作幂等，不会冲突）
    if (!window.__modalEscBound) {
        window.__modalEscBound = true;
        document.addEventListener('keydown', function(e) {
            if (e.key !== 'Escape') return;
            for (var i = MODAL_REGISTRY.length - 1; i >= 0; i--) {
                var el = document.getElementById(MODAL_REGISTRY[i].id);
                if (el && isVisible(el)) {
                    window.__closeModalEl(el);
                    break;
                }
            }
        });
    }
})();

// ============================================
// 站内搜索功能 (v0.4.6-dev)
// 使用 Fuse.js 实现模糊搜索，支持中文
// 统一接口 searchWebsite() 便于未来迁移后端
// ============================================

let searchIndexData = null;
let searchFuse = null;
let searchInitialized = false;

async function searchWebsite(keyword) {
    if (!searchIndexData) {
        try {
            const response = await fetch('search-index.json');
            if (!response.ok) throw new Error('Failed to load search index');
            searchIndexData = await response.json();
        } catch (err) {
            console.error('搜索索引加载失败:', err);
            return [];
        }
    }

    if (!searchFuse) {
        if (typeof Fuse === 'undefined') {
            console.error('Fuse.js 未加载');
            return [];
        }
        searchFuse = new Fuse(searchIndexData, {
            keys: ['title', 'desc', 'keywords', 'category'],
            threshold: 0.3,
            distance: 100,
            includeScore: true
        });
    }

    if (!keyword.trim()) return [];
    const results = searchFuse.search(keyword.trim());
    return results.slice(0, 15).map(r => r.item);
}

function initSearch() {
    const searchWrapper = document.querySelector('.search-wrapper');
    if (!searchWrapper) return;

    const searchInput = searchWrapper.querySelector('.search-input');
    const searchResults = searchWrapper.querySelector('.search-results');
    const searchClear = searchWrapper.querySelector('.search-clear');

    if (!searchInput || !searchResults) return;

    // ===== 注入「按钮 + 右上滑出面板」结构（28 页 HTML 无需改动） =====
    // 原 .search-box（输入行）与 .search-results（结果区）被移入面板，
    // 移动 DOM 节点不会丢失已绑定事件，后续搜索逻辑完全复用。
    const searchBox = searchWrapper.querySelector('.search-box');
    const searchToggle = document.createElement('button');
    searchToggle.type = 'button';
    searchToggle.className = 'search-toggle';
    searchToggle.setAttribute('aria-label', '搜索（快捷键 /）');
    searchToggle.innerHTML = '🔍';

    const searchPanel = document.createElement('div');
    searchPanel.className = 'search-panel';

    searchWrapper.appendChild(searchToggle);
    searchWrapper.appendChild(searchPanel);
    if (searchBox) searchPanel.appendChild(searchBox);
    searchPanel.appendChild(searchResults);

    const panelHint = document.createElement('div');
    panelHint.className = 'search-panel-hint';
    panelHint.textContent = '↑↓ 选择 · Enter 打开 · ESC 关闭';
    searchPanel.appendChild(panelHint);

    // 标记「焦点是由悬浮带进来的」，用于鼠标移开时一并收回焦点
    let focusFromHover = false;

    function openSearchPanel(focusInput) {
        searchWrapper.classList.add('open');
        searchToggle.setAttribute('aria-expanded', 'true');
        // 只有点按钮 / 快捷键时才抢焦点；悬浮展开不打断用户原有操作
        if (focusInput) {
            focusFromHover = false;
            // 用 setTimeout 而非 rAF：无头/后台标签页下 rAF 可能不触发，导致聚焦丢失
            setTimeout(function() { searchInput.focus(); }, 60);
        }
    }
    function closeSearchPanel() {
        searchWrapper.classList.remove('open');
        searchToggle.setAttribute('aria-expanded', 'false');
        focusFromHover = false;
    }

    // 点击：打开并聚焦；已打开时再点关闭
    searchToggle.addEventListener('click', function() {
        if (searchWrapper.classList.contains('open')) {
            closeSearchPanel();
        } else {
            openSearchPanel(true);
        }
    });

    // 悬浮：桌面端鼠标掠过即展开（不抢焦点），移开自动收起。
    // 已输入内容或输入框仍在聚焦时不收起，避免打字途中面板消失。
    const canHover = window.matchMedia
        ? window.matchMedia('(hover: hover) and (pointer: fine)').matches
        : false;
    if (canHover) {
        let hoverOpenTimer = null;
        let hoverCloseTimer = null;

        searchWrapper.addEventListener('mouseenter', function() {
            clearTimeout(hoverCloseTimer);
            if (searchWrapper.classList.contains('open')) return;
            hoverOpenTimer = setTimeout(function() {
                openSearchPanel(false);
            }, 120);
        });

        searchWrapper.addEventListener('mouseleave', function() {
            clearTimeout(hoverOpenTimer);
            hoverCloseTimer = setTimeout(function() {
                const typing = document.activeElement === searchInput;
                const hasText = searchInput.value.trim() !== '';
                if (!typing && !hasText) {
                    closeSearchPanel();
                } else if (focusFromHover && !hasText) {
                    // 焦点是悬浮带进来的，且一个字都没输入：连焦点一起收回，
                    // 否则会因「聚焦即不收起」把面板一直挂在那里挡内容
                    searchInput.blur();
                    closeSearchPanel();
                }
            }, 220);
        });

        // 方案 B：悬浮只负责展开面板，指针真正移进输入行时才聚焦，
        // 这样「只是路过导航右上角」不会抢走别处（如留言板）的输入焦点
        if (searchBox) {
            searchBox.addEventListener('mouseenter', function() {
                if (document.activeElement === searchInput) return;
                if (!searchWrapper.classList.contains('open')) return;
                focusFromHover = true;
                searchInput.focus();
            });
        }
    }

    let debounceTimer = null;
    let activeResultIndex = -1;
    let currentResults = [];

    function renderResults(results, keyword) {
        searchResults.innerHTML = '';

        if (!results || results.length === 0) {
            searchResults.innerHTML = `
                <div class="search-empty">
                    未找到相关结果
                    <div class="suggestion">试试其他关键词，如"语录"、"电影"、"兴趣"</div>
                </div>
            `;
            searchResults.classList.add('active');
            return;
        }

        const resultsHTML = results.map((item, index) => {
            const highlightTitle = keyword
                ? item.title.replace(new RegExp(escapeRegExp(keyword), 'gi'), m => `<mark>${m}</mark>`)
                : item.title;
            const highlightDesc = keyword && item.desc
                ? item.desc.replace(new RegExp(escapeRegExp(keyword), 'gi'), m => `<mark>${m}</mark>`)
                : (item.desc || '');

            return `
                <div class="search-result-item ${index === activeResultIndex ? 'active' : ''}" data-url="${item.url}">
                    <div class="result-title">${highlightTitle}</div>
                    <div class="result-meta">
                        <span class="result-category">${item.category}</span>
                    </div>
                    <div class="result-desc">${highlightDesc}</div>
                </div>
            `;
        }).join('');

        searchResults.innerHTML = resultsHTML;
        searchResults.classList.add('active');

        searchResults.querySelectorAll('.search-result-item').forEach(el => {
            el.addEventListener('click', () => {
                const url = el.getAttribute('data-url');
                if (url) {
                    if (window.__pjaxNavigate) { window.__pjaxNavigate(new URL(url, location.href).href, true); }
                    else { window.location.href = url; }
                }
            });
        });
    }

    function escapeRegExp(string) {
        return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    async function handleSearch() {
        const keyword = searchInput.value.trim();

        if (!keyword) {
            searchResults.classList.remove('active');
            searchResults.innerHTML = '';
            activeResultIndex = -1;
            currentResults = [];
            searchClear.classList.remove('visible');
            return;
        }

        searchClear.classList.add('visible');
        searchResults.innerHTML = '<div class="search-loading">搜索中...</div>';
        searchResults.classList.add('active');

        activeResultIndex = -1;
        currentResults = await searchWebsite(keyword);
        renderResults(currentResults, keyword);
    }

    searchInput.addEventListener('input', function() {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(handleSearch, 200);
    });

    searchInput.addEventListener('focus', function() {
        if (searchInput.value.trim()) {
            handleSearch();
        }
    });

    searchInput.addEventListener('keydown', function(e) {
        if (!searchResults.classList.contains('active') || currentResults.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            activeResultIndex = (activeResultIndex + 1) % currentResults.length;
            updateActiveItem();
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            activeResultIndex = activeResultIndex <= 0 ? currentResults.length - 1 : activeResultIndex - 1;
            updateActiveItem();
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeResultIndex >= 0 && activeResultIndex < currentResults.length) {
                const url = currentResults[activeResultIndex].url;
                if (window.__pjaxNavigate) { window.__pjaxNavigate(new URL(url, location.href).href, true); }
                else { window.location.href = url; }
            }
        } else if (e.key === 'Escape') {
            searchResults.classList.remove('active');
        }
    });

    function updateActiveItem() {
        const items = searchResults.querySelectorAll('.search-result-item');
        items.forEach((item, index) => {
            item.classList.toggle('active', index === activeResultIndex);
            if (index === activeResultIndex) {
                item.scrollIntoView({ block: 'nearest' });
            }
        });
    }

    if (searchClear) {
        searchClear.addEventListener('click', function() {
            searchInput.value = '';
            searchResults.classList.remove('active');
            searchResults.innerHTML = '';
            activeResultIndex = -1;
            currentResults = [];
            searchClear.classList.remove('visible');
            searchInput.focus();
        });
    }

    // document 级监听只在首次绑定（PJAX 换页后复用），查询时用实时 DOM
    if (!searchInitialized) {
        searchInitialized = true;

        document.addEventListener('click', function(e) {
            const wrapper = document.querySelector('.search-wrapper');
            if (wrapper && wrapper.classList.contains('open') && !wrapper.contains(e.target)) {
                wrapper.classList.remove('open');
            }
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                const wrapper = document.querySelector('.search-wrapper');
                if (wrapper && wrapper.classList.contains('open')) {
                    wrapper.classList.remove('open');
                    const t = wrapper.querySelector('.search-toggle');
                    if (t) t.focus();
                }
                return;
            }
            // “/” 快捷键唤起搜索面板（正在输入或按住修饰键时不拦截）
            if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const t = e.target;
                const tag = t && t.tagName;
                const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable);
                if (typing) return;
                const wrapper = document.querySelector('.search-wrapper');
                if (!wrapper) return;
                e.preventDefault();
                if (!wrapper.classList.contains('open')) {
                    const toggle = wrapper.querySelector('.search-toggle');
                    if (toggle) toggle.click();
                } else {
                    const input = wrapper.querySelector('.search-input');
                    if (input) input.focus();
                }
            }
        });
    }
}

// ============================================
// 书籍详情数据 (v0.4.0)
// ============================================

const bookData = {
    'lihongzhang': {
        title: '📚 李鸿章传',
        subtitle: '梁启超',
        image: 'images/book-lihongzhang.jpg',
        fallbackImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=book%20cover%20biography%20of%20li%20hongzhang%20qing%20dynasty%20chinese%20classical%20ink%20wash%20portrait%20style&image_size=portrait_2_3',
        meta: ['📖 历史人物传记', '📅 1901年', '✍️ 梁启超', { text: '晚清一代权臣的跌宕人生；国学大家梁启超信实之作', wide: true }],
        summary: '梁启超为李鸿章所作的传记，是中国近代人物传记的经典之作。全书以李鸿章一生的军政外交为主线，既总结其功过得失，更以李氏为切口，勾勒出晚清中国的整体社会环境与内忧外患。梁启超以"敬重其才干、惋惜其见识、同情其际遇"的笔触，得出了"李鸿章是时势造英雄，而非英雄造时势"的核心论断，被誉为研究中国近代史绕不开的必读书。',
        thoughts: [
            '很少有历史人物传记能给我留下如此深刻的印象，梁启超先生这部《李鸿章传》便是其中之一。它不仅总结了李鸿章一生的功过，更详细勾勒出中国近代史、晚清史的整体社会环境，以及中国当时所面临的具体困境，由此得出<span class="review-highlight">"李鸿章是时势造英雄，而非英雄造时势"</span>这一结论。',
            '作者梁启超先生敬重李鸿章的才干、惋惜他的见识、同情他的际遇——"若以李鸿章比诸汉之霍光、曹操，明之张居正，与夫近世欧美日本所谓立宪君主国之大臣，则其权固有迵不相俟者。"李鸿章所处的，是一个沿袭数千年君权专制的国家，又恰逢专制政体发展成熟、专制制度达到极点的时代；这又是一个由满洲人入主中原所建立的王朝，满汉杂居多年、汉族人权利逐渐开始恢复。但这个时代充满危机，外有西方列强环伺，内有叛乱蜂起，正是这样的时势，"造出"李鸿章这样的人物。',
            '作为军事家，李鸿章可谓才华横溢——"李鸿章之用兵也，谋定后动，料敌如神，故军中十五年，未尝有所挫衄"。他曾与曾国藩等人配合，击败李秀成，平定了给予清朝沉重打击的太平天国；面对十多年来众多将领束手无策的剽悍敌人——"捻军"，他也不过用了一年的时间就将其平定。李鸿章曾师从曾国藩多年，涵养出道义仁德，磨炼出军事才干，一生身体力行任劳任怨，坚忍不拔。',
            '兴办洋务与甲午战败，是李鸿章悲剧命运的开端。当时中国兴办洋务的人士，无人比得上李鸿章；但要说他真通晓洋务，那为何我国兴办洋务不仅没有崛起，还反而愈加衰落了呢？可见<span class="review-highlight">李鸿章通晓洋务，却不谙国务</span>。他兴办了那么多西式工商业、西式军队，但一方面朝廷群臣争议，对他掣肘牵制，另一方面自身见识不足、自视甚高、用人失当。他不明白政府和人民的权责关系，最后可谓东施效颦、邯郸学步，最终一无所得，在中日战争中败北，让中国人蒙受了深重的民族耻辱。',
            '西报有论者曰："日本非与中国战，实与李鸿章一人战耳"，这句话虽有些过头，实际情况却也大体如此。中日甲午战争因朝鲜问题而起，李鸿章在外交举措上失误，从而留下千古遗恨。清政府外交上怯懦怕事，不仅让中国失去对朝鲜这一藩属国的控制，还被迫让日本势力介入朝鲜，最终纠葛不清，爆发战争。但众多中国将率卑劣闲散，临阵先逃，谎报军情；军队管理混乱、士气涣散。再加上政府的腐败无能、李鸿章的计策失误，未能洞察先机。最终中国陆军在朝鲜惨败，北洋舰队更是全军覆没！',
            '甲午战争之后，李鸿章以一人之身成为众矢之的，几乎被骂得体无完肤。平心而论，他当然有难辞其咎之处。但那些谴责、怪罪李鸿章的人，其所应负的责任、应承担的罪过更是数倍于他！这场战争中几乎没有一个将帅是不辜负国家的。但相对而言，李鸿章所统辖的军队，仍比其余将领所统领的军队的优秀。可以说清朝的军队全军腐败，但单独将罪责归咎于李鸿章是不合适的。<span class="review-highlight">那些虚伪骄横之徒，自身不承担任何责任，只惯于在他人背后挑毛病、论是非，一逞口舌之快，但从不思考改变现状、解决问题的办法；这些人实在是致使国家灭亡最具杀伤力的武器。</span>而李鸿章在这场战斗中的作为，已称得上真英豪，虽败犹荣。',
            '自此，李鸿章在军事上的声誉戛然而止，外交上的困难又接踵而至。他从处理"天津教案"起涉足国家外交事务，半辈子致力于外交，因而在国内外享有极大的威望。此前他仕途一帆风顺，本如天之骄子，但在朝鲜的外交策略上的重大失误，最终导致战败后和日本议和，签下丧权辱国的《马关条约》。作者认为，李鸿章的外交手段在中国确实堪称一流，但放在世界上则远逊于人。他的外交，主要是联合某个国家来牵制另一个国家，终究未能收到成效。中国国力脆弱，缺乏自立之本，联合别的国家也就难免受制于人；因此就算换一个才干更出色的人来主持外交，也不得不隐忍周旋，在外交上无计可施。',
            '李鸿章晚年病魔缠身，此时八国联军侵入北京，中国又被迫签订了《辛丑条约》，遭此变故，又积劳成疾，最终病逝。李鸿章既是中国几千年历史的一大重要人物，也是十九世纪世界史上的重要人物。<span class="review-highlight">"不学无术、不敢破格"是他的短处，"不辞劳苦、不畏诽谤"是他的长处。</span>总而言之，他是个有才气无学识之人，是个有阅历而无血性之人。临终之前，他担当责任毫不推卸，却不曾留下长远规划，供后人继承其志。',
            '作者梁启超在文末感叹："如今满朝官员，没有一个能比得上李鸿章的。而今后内忧外患的风潮，将比李鸿章的时代还要严重许多。如今再想求得一个像李鸿章这样的人物，已是一片渺茫。想到中国未来的前途不禁毛骨悚然，不知道漫漫长路终归何处。"在我看来，这是对十九世纪末中国最客观的评说。如今已经是二十一世纪，中华民族伟大复兴的梦想正逐步成为现实，正所谓<span class="review-highlight">"俱往矣，数风流人物，还看今朝"</span>。',
            '回看李鸿章的一生，他虽有才具与担当，却终究未能扭转晚清的颓局，也无力为时代另开新路——这正印证了"是时势造出了李鸿章这样的英雄，而非英雄造出时势"这一结论。回望这段历史，既可见时代对个人的束缚，也可见个人在困局中的坚守。<span class="review-highlight">读史明智，前车之鉴正是今人砥砺前行的起点。</span>'
        ],
        signature: 'XueXue<br>2026年11月22日'
    }
};

// ============================================
// 全站悬浮音乐播放器（多曲切换 + 暂停/继续 + 记忆偏好）
// 音乐文件：audio/ 目录下（首次播放时才加载，不影响页面打开速度）
// ============================================
(function initMusicPlayer() {
    // 播放列表（替换为真实音乐时改这里即可）
    const PLAYLIST = [
        { src: 'audio/Life Is Like A Boat.m4a', title: 'Life Is Like A Boat', artist: 'Rie fu' },
        { src: 'audio/Red Rock for Mother Russia.m4a', title: 'Red Rock for Mother Russia', artist: 'IIA' },
        { src: 'audio/想你的三百六十五天.m4a', title: '想你的三百六十五天', artist: '李玟' }
    ];
    const TRACK_KEY = 'bgmTrack';     // 记忆：曲目索引

    // 动态创建播放器 UI（全站生效，无需改每个页面）
    const wrap = document.createElement('div');
    wrap.id = 'musicPlayer';
    wrap.className = 'music-player';
    wrap.innerHTML =
        '<button class="music-prev" title="上一首" aria-label="上一首">⏮</button>' +
        '<button class="music-toggle" id="musicToggle" type="button" aria-label="播放/暂停">' +
            '<span class="music-disc"><span class="music-note">♪</span></span>' +
        '</button>' +
        '<button class="music-next" title="下一首" aria-label="下一首">⏭</button>';
    document.body.appendChild(wrap);

    // 歌曲信息提示
    let tipTimer = null;
    function showTip(text) {
        let tip = document.getElementById('musicTip');
        if (!tip) {
            tip = document.createElement('div');
            tip.id = 'musicTip';
            tip.className = 'music-tip';
            document.body.appendChild(tip);
        }
        tip.textContent = text;
        tip.classList.add('show');
        clearTimeout(tipTimer);
        tipTimer = setTimeout(() => tip.classList.remove('show'), 2400);
    }

    const toggleBtn = wrap.querySelector('#musicToggle');
    const prevBtn = wrap.querySelector('.music-prev');
    const nextBtn = wrap.querySelector('.music-next');

    let audio = null;
    let currentTrack = Math.max(0, Math.min(PLAYLIST.length - 1, parseInt(localStorage.getItem(TRACK_KEY)) || 0));

    // 懒加载：第一次播放时才创建 Audio
    function ensureAudio() {
        if (audio) return audio;
        audio = new Audio();
        audio.volume = 0.4;
        audio.addEventListener('ended', function () { nextTrack(true); }); // 播完自动切下一首
        audio.addEventListener('error', function () {
            toggleBtn.classList.remove('playing');
            showTip('暂无音乐文件');
        });
        return audio;
    }

    function loadTrack(idx) {
        currentTrack = (idx + PLAYLIST.length) % PLAYLIST.length; // 循环
        localStorage.setItem(TRACK_KEY, currentTrack);
        if (audio) {
            audio.src = PLAYLIST[currentTrack].src;
        }
    }

    function playMusic() {
        ensureAudio();
        if (!audio.src) audio.src = PLAYLIST[currentTrack].src;
        audio.play().then(function () {
            toggleBtn.classList.add('playing');
            showTip('♪ ' + PLAYLIST[currentTrack].title + ' — ' + PLAYLIST[currentTrack].artist);
        }).catch(function () { /* 浏览器自动播放拦截，静默处理 */ });
    }

    function pauseMusic() {
        if (audio) audio.pause();
        toggleBtn.classList.remove('playing');
    }

    function nextTrack(autoPlay) {
        loadTrack(currentTrack + 1);
        if (autoPlay && toggleBtn.classList.contains('playing')) {
            audio.currentTime = 0;
            playMusic();
        } else if (autoPlay) {
            playMusic();
        } else {
            showTip('♪ ' + PLAYLIST[currentTrack].title + ' — ' + PLAYLIST[currentTrack].artist);
        }
    }

    function prevTrack() {
        loadTrack(currentTrack - 1);
        if (toggleBtn.classList.contains('playing')) {
            audio.currentTime = 0;
            playMusic();
        } else {
            showTip('♪ ' + PLAYLIST[currentTrack].title + ' — ' + PLAYLIST[currentTrack].artist);
        }
    }

    // 点击唱片：播放/暂停
    toggleBtn.addEventListener('click', function () {
        if (toggleBtn.classList.contains('playing')) {
            pauseMusic();
        } else {
            playMusic();
        }
    });

    prevBtn.addEventListener('click', function (e) { e.stopPropagation(); prevTrack(); });
    nextBtn.addEventListener('click', function (e) { e.stopPropagation(); nextTrack(true); });
})();
