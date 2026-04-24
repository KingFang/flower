/* ================================================
FLEUR — Main JavaScript
================================================ */

document.addEventListener('DOMContentLoaded', () => {

/* ── Custom Cursor ── */
const cursor = document.querySelector('.cursor');
const ring = document.querySelector('.cursor-ring');

if (cursor && ring) {
	let mouseX = 0, mouseY = 0;
	let ringX = 0, ringY = 0;

	document.addEventListener('mousemove', (e) => {
	mouseX = e.clientX;
	mouseY = e.clientY;
	cursor.style.transform = `translate(${mouseX - 5}px, ${mouseY - 5}px)`;
	});

	// Smooth ring follow
	const animateRing = () => {
	ringX += (mouseX - ringX - 19) * 0.12;
	ringY += (mouseY - ringY - 19) * 0.12;
	ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
	requestAnimationFrame(animateRing);
	};
	animateRing();

	document.querySelectorAll('a, button, .filter-btn, .product-card').forEach(el => {
	el.addEventListener('mouseenter', () => {
		cursor.classList.add('active');
		ring.classList.add('active');
	});
	el.addEventListener('mouseleave', () => {
		cursor.classList.remove('active');
		ring.classList.remove('active');
	});
	});
}

/* ── Navbar Scroll ── */
const nav = document.querySelector('nav[aria-label="メインナビゲーション"]');
const onScroll = () => {
	if (nav) nav.classList.toggle('scrolled', window.scrollY > 60);
};
window.addEventListener('scroll', onScroll, { passive: true });

/* ── Mobile Menu ── */
const hamburger = document.querySelector('.hamburger');
const mobileMenu = document.querySelector('.mobile-menu');
const overlay = document.querySelector('.mobile-overlay');
const closeBtn = document.querySelector('.mobile-menu-close');

const openMenu = () => {
	mobileMenu.classList.add('open');
	overlay.classList.add('show');
	document.body.style.overflow = 'hidden';
};

const closeMenu = () => {
	mobileMenu.classList.remove('open');
	overlay.classList.remove('show');
	document.body.style.overflow = '';
};

if (hamburger) hamburger.addEventListener('click', openMenu);
if (closeBtn)closeBtn.addEventListener('click', closeMenu);
if (overlay) overlay.addEventListener('click', closeMenu);

document.querySelectorAll('.mobile-nav-links a').forEach(link => {
	link.addEventListener('click', closeMenu);
});

/* ── Scroll Reveal ── */
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
	entries.forEach(entry => {
	if (entry.isIntersecting) {
		entry.target.classList.add('visible');
		revealObserver.unobserve(entry.target);
	}
	});
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

/* ── Product Filter ── */
const filterBtns = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterBtns.forEach(btn => {
	btn.addEventListener('click', () => {
	filterBtns.forEach(b => b.classList.remove('active'));
	btn.classList.add('active');

	const filter = btn.dataset.filter;

	productCards.forEach(card => {
		const cat = card.dataset.category;
		const match = filter === 'all' || cat === filter;

		card.style.transition = 'opacity 0.3s, transform 0.3s';

		if (match) {
		card.style.opacity = '1';
		card.style.transform = '';
		card.style.pointerEvents = '';
		} else {
		card.style.opacity = '0.25';
		card.style.transform = 'scale(0.97)';
		card.style.pointerEvents = 'none';
		}
	});
	});
});

/* ── Counter Animation ── */
const counters = document.querySelectorAll('[data-count]');
let counted = false;

const countObserver = new IntersectionObserver((entries) => {
	entries.forEach(entry => {
	if (entry.isIntersecting && !counted) {
		counted = true;
		counters.forEach(counter => {
		const target = parseInt(counter.dataset.count);
		const suffix = counter.dataset.suffix || '';
		const duration = 1800;
		const start = performance.now();

		const update = (now) => {
			const elapsed = now - start;
			const progress = Math.min(elapsed / duration, 1);
			const ease = 1 - Math.pow(1 - progress, 3);
			counter.textContent = Math.round(ease * target) + suffix;
			if (progress < 1) requestAnimationFrame(update);
		};
		requestAnimationFrame(update);
		});
	}
	});
}, { threshold: 0.5 });

if (counters.length > 0) {
	countObserver.observe(document.querySelector('#about'));
}

/* ── Smooth Scroll ── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
	anchor.addEventListener('click', (e) => {
	const target = document.querySelector(anchor.getAttribute('href'));
	if (target) {
		e.preventDefault();
		const offset = 80;
		const top = target.getBoundingClientRect().top + window.scrollY - offset;
		window.scrollTo({ top, behavior: 'smooth' });
	}
	});
});

/* ── Contact Form ── */
const form = document.querySelector('#contact-form');
if (form) {
	const submitBtn = form.querySelector('.form-submit');
	const successMsg = document.querySelector('.success-msg');

	// Real-time validation
	const validateField = (field) => {
	const errorEl = field.parentElement.querySelector('.form-error');
	if (!errorEl) return true;

	let valid = true;
	let msg = '';

	if (field.hasAttribute('required') && !field.value.trim()) {
		valid = false;
		msg = 'この項目は必須です。';
	} else if (field.type === 'email' && field.value) {
		const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		if (!re.test(field.value)) {
		valid = false;
		msg = '有効なメールアドレスを入力してください。';
		}
	} else if (field.name === 'phone' && field.value) {
		const re = /^[\d\-\+\(\)\s]+$/;
		if (!re.test(field.value)) {
		valid = false;
		msg = '有効な電話番号を入力してください。';
		}
	}

	if (valid) {
		errorEl.classList.remove('show');
		field.style.borderColor = 'rgba(138, 158, 133, 0.5)';
	} else {
		errorEl.textContent = msg;
		errorEl.classList.add('show');
		field.style.borderColor = '#B87878';
	}

	return valid;
	};

	form.querySelectorAll('input, select, textarea').forEach(field => {
	field.addEventListener('blur', () => validateField(field));
	field.addEventListener('input', () => {
		if (field.style.borderColor === 'rgb(184, 120, 120)') validateField(field);
	});
	});

	form.addEventListener('submit', async (e) => {
	e.preventDefault();

	// Validate all fields
	let allValid = true;
	form.querySelectorAll('input[required], select[required], textarea[required]').forEach(field => {
		if (!validateField(field)) allValid = false;
	});

	if (!allValid) return;

	submitBtn.classList.add('loading');
	submitBtn.textContent = '送信中...';

	try {
		const formData = new FormData(form);
		const response = await fetch('contact.php', {
		method: 'POST',
		body: formData
		});

		const result = await response.json();

		if (result.success) {
		form.style.display = 'none';
		if (successMsg) successMsg.classList.add('show');
		} else {
		throw new Error(result.message || 'エラーが発生しました。');
		}
	} catch (err) {
		submitBtn.classList.remove('loading');
		submitBtn.textContent = '再度お試しください';
		setTimeout(() => {
		submitBtn.textContent = '送信する';
		}, 3000);
		console.error('Form error:', err);
	}
	});
}

/* ── Parallax subtle ── */
const heroImg = document.querySelector('.hero-image-wrap img');
if (heroImg && window.innerWidth > 768) {
	window.addEventListener('scroll', () => {
	const scrolled = window.scrollY;
	heroImg.style.transform = `translateY(${scrolled * 0.08}px)`;
	}, { passive: true });
}

});
