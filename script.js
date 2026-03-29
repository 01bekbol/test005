const PHONE_NUMBER = '77076272800'
let currentPlatform = ''
let cart = []

// 1. УПРАВЛЕНИЕ МЕНЮ И НАВИГАЦИЕЙ
function updateNavActive(targetId) {
	const navLinks = document.querySelectorAll('.menu a')
	navLinks.forEach(link => {
		link.classList.remove('active')
		const href = link.getAttribute('href').replace('#', '')
		if (
			href === targetId ||
			(targetId === 'sub-menu' && href === 'platforms')
		) {
			link.classList.add('active')
		}
	})
}
// 1. УПРАВЛЕНИЕ МЕНЮ И НАВИГАЦИЕЙ (Исправленная версия)
const sectionObserver = new IntersectionObserver(
	entries => {
		entries.forEach(entry => {
			if (entry.isIntersecting) {
				const id = entry.target.getAttribute('id')

				// 1. Обновляем активный пункт меню
				updateNavActive(id)

				// 2. Анимация появления элементов (отзывы и т.д.)
				const revealElements = entry.target.querySelectorAll('.reveal')
				revealElements.forEach(el => {
					el.classList.add('active')
				})
			}
		})
	},
	{
		threshold: 0.1, // Срабатывает быстрее (важно для мобилок)
		rootMargin: '0px 0px -50px 0px', // Небольшой отступ снизу
	},
)

// Применяем наблюдатель ко всем секциям
document.querySelectorAll('section').forEach(section => {
	sectionObserver.observe(section)
})

// 2. WHATSAPP ФУНКЦИИ
function sendToWhatsApp() {
	const gameOffered = document.getElementById('game_offered').value
	const gameWanted = document.getElementById('game_wanted').value
	const consoleType = document.getElementById('console_type').value

	if (!gameOffered || !gameWanted) {
		alert('Пожалуйста, заполните названия игр!')
		return
	}

	const message = `Здравствуйте! Хочу сделать Trade In:\nСДАЮ: ${gameOffered}\nПОКУПАЮ: ${gameWanted}\nПРИСТАВКА: ${consoleType}`
	window.open(
		`https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message)}`,
		'_blank',
	)
}

function sendConsultation(subType = '') {
	let text = 'Здравствуйте! Хочу получить консультацию по играм.'
	if (subType) {
		text = `Здравствуйте! Хочу оформить подписку: ${subType} для PlayStation ${currentPlatform}.`
	}
	window.open(
		`https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(text)}`,
		'_blank',
	)
}

// 3. ЛОГИКА МЕНЮ ПЛАТФОРМ
function showSubMenu(platform) {
	currentPlatform = platform.toUpperCase()
	const selected = platform.toLowerCase()
	const platformsSection = document.getElementById('platforms')
	const subMenu = document.getElementById('sub-menu')

	if (platformsSection) platformsSection.style.display = 'none'

	if (subMenu) {
		// ПРОВЕРКА ЭКРАНА: если ширина меньше 600px, включаем сетку (2 колонки)
		if (window.innerWidth <= 600) {
			subMenu.style.display = 'grid'
		} else {
			subMenu.style.display = 'flex'
		}

		subMenu.scrollIntoView({ behavior: 'smooth', block: 'start' })
	}

	const gameCards = document.querySelectorAll('.game-card')
	gameCards.forEach(card => {
		const cardPlatform = card.getAttribute('data-platform')
		if (selected === 'ps4') {
			card.style.display = cardPlatform === 'ps5' ? 'none' : 'flex'
		} else {
			card.style.display = 'flex'
		}
	})

	const allPs4Elements = document.querySelectorAll(
		'.sub-price-ps4, .universal-ps4',
	)
	const allPs5Elements = document.querySelectorAll(
		'.sub-price-ps5, .universal-ps5',
	)

	;[...allPs4Elements, ...allPs5Elements].forEach(
		el => (el.style.display = 'none'),
	)

	if (selected === 'ps4') {
		allPs4Elements.forEach(el => (el.style.display = 'flex'))
	} else {
		allPs5Elements.forEach(el => (el.style.display = 'flex'))
	}
}

function showSubscriptions() {
	document.getElementById('sub-menu').style.display = 'none'
	const subsSection = document.getElementById('subscriptions')
	const mainTitle = subsSection.querySelector('.section-title')
	if (mainTitle) {
		mainTitle.innerHTML = `ПОДПИСКИ НА <span class="glow-text">PLAYSTATION ${currentPlatform}</span>`
	}
	const tags = subsSection.querySelectorAll('.platform-tag')
	tags.forEach(tag => {
		tag.innerText = `ПОДПИСКИ • PLAYSTATION ${currentPlatform}`
	})
	subsSection.style.display = 'flex'
	subsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function hideSubscriptions() {
	document.getElementById('subscriptions').style.display = 'none'
	document.getElementById('sub-menu').style.display = 'flex'
}

function hideSubMenu() {
	document.getElementById('sub-menu').style.display = 'none'
	document.getElementById('platforms').style.display = 'flex'
}

function showGamesCatalog() {
	document.getElementById('sub-menu').style.display = 'none'
	const catalog = document.getElementById('games-catalog')
	if (catalog) {
		catalog.style.display = 'flex'
		catalog.scrollIntoView({ behavior: 'smooth', block: 'start' })
	}
}

function hideGamesCatalog() {
	document.getElementById('games-catalog').style.display = 'none'
	document.getElementById('sub-menu').style.display = 'flex'
}

function resetToPlatforms(event) {
	event.preventDefault()
	const sectionsToHide = [
		'sub-menu',
		'subscriptions',
		'games-catalog',
		'combo-catalog',
	]
	sectionsToHide.forEach(id => {
		const el = document.getElementById(id)
		if (el) el.style.display = 'none'
	})
	const platformsSection = document.getElementById('platforms')
	if (platformsSection) {
		platformsSection.style.display = 'flex'
		platformsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
	}
}

// 4. ФИЛЬТРАЦИЯ И ПОИСК
document.addEventListener('DOMContentLoaded', () => {
	const searchInput = document.getElementById('gameSearch')
	const genreTags = document.querySelectorAll('.genre-tag')
	const statusButtons = document.querySelectorAll('.filter-btn')

	function filterGames() {
		const searchText = (searchInput ? searchInput.value : '').toLowerCase()
		const activeGenres = Array.from(
			document.querySelectorAll('.genre-tag.active'),
		).map(tag => tag.dataset.category.toLowerCase())
		const activeBtn = document.querySelector('.filter-btn.active')
		const activeStatus = activeBtn ? activeBtn.dataset.status : 'all'
		const gameCards = document.querySelectorAll('.game-card')

		gameCards.forEach(card => {
			const title = card.querySelector('.game-title').textContent.toLowerCase()
			const cardCategoriesArray = (card.dataset.category || '')
				.toLowerCase()
				.split(' ')
			const status = card.dataset.status || 'all'
			const cardPlatform = card.dataset.platform || 'both'

			const matchesSearch = title.includes(searchText)
			const matchesCategory =
				activeGenres.includes('all') ||
				activeGenres.some(genre => cardCategoriesArray.includes(genre))
			const matchesStatus = activeStatus === 'all' || status === activeStatus
			const matchesPlatform =
				currentPlatform === 'PS4' ? cardPlatform !== 'ps5' : true

			if (
				matchesSearch &&
				matchesCategory &&
				matchesStatus &&
				matchesPlatform
			) {
				card.style.display = 'flex'
				card.style.opacity = '1'
			} else {
				card.style.display = 'none'
				card.style.opacity = '0'
			}
		})
	}

	genreTags.forEach(tag => {
		tag.addEventListener('click', () => {
			if (tag.dataset.category === 'all') {
				genreTags.forEach(t => t.classList.remove('active'))
				tag.classList.add('active')
			} else {
				document
					.querySelector('.genre-tag[data-category="all"]')
					?.classList.remove('active')
				tag.classList.toggle('active')
				if (document.querySelectorAll('.genre-tag.active').length === 0) {
					document
						.querySelector('.genre-tag[data-category="all"]')
						?.classList.add('active')
				}
			}
			filterGames()
		})
	})

	statusButtons.forEach(btn => {
		if (btn.id === 'loadMoreBtn') return // Игнорируем кнопку отзывов в фильтрации
		btn.addEventListener('click', () => {
			const isAlreadyActive = btn.classList.contains('active')
			statusButtons.forEach(b => b.classList.remove('active'))
			if (!isAlreadyActive) {
				btn.classList.add('active')
			} else {
				document
					.querySelector('.filter-btn[data-status="all"]')
					?.classList.add('active')
			}
			filterGames()
		})
	})

	if (searchInput) searchInput.addEventListener('input', filterGames)
})

// 5. ЛОГИКА КОРЗИНЫ
function toggleCart() {
	document.getElementById('cart-drawer').classList.toggle('active')
	document.getElementById('cart-overlay').classList.toggle('active')
}

function updateCartBadge() {
	const badge = document.getElementById('cart-count')
	if (!badge) return
	badge.innerText = cart.length
	badge.style.display = cart.length > 0 ? 'flex' : 'none'
}

function updateCartUI() {
	const container = document.getElementById('cart-items')
	const totalEl = document.getElementById('total-amount')
	if (!container || !totalEl) return

	container.innerHTML = ''
	let total = 0

	if (cart.length === 0) {
		container.innerHTML = `<div class="empty-cart-wrapper"><div class="empty-cart-icon">🛒</div><h3>Корзина пуста</h3></div>`
	} else {
		cart.forEach((item, index) => {
			total += item.price
			container.innerHTML += `
        <div class="cart-item">
          <img src="${item.img}">
          <div class="item-info">
            <h4>${item.name}</h4>
            <p>${item.version} | ${item.platform}</p>
            <div class="item-price">${item.price.toLocaleString()} ₸</div>
          </div>
          <button class="remove-item" onclick="removeFromCart(${index})">×</button>
        </div>`
		})
	}
	totalEl.innerText = `${total.toLocaleString()} ₸`
	updateCartBadge()
}

function addToCartSmart(button, itemName, imgSrc) {
	const card = button.closest('.game-card') || button.closest('.sub-card')
	const selectedOption = card.querySelector('input[type="radio"]:checked')
	if (!selectedOption) return alert('Выберите вариант')

	const actionBadge = card.querySelector('.action-badge, .action-tag')
	cart.push({
		name: itemName,
		version: selectedOption.value,
		price: parseInt(selectedOption.getAttribute('data-price')),
		img: imgSrc,
		platform: currentPlatform,
		promo: actionBadge ? actionBadge.innerText : null,
	})
	updateCartUI()
	toggleCart()
}

function removeFromCart(index) {
	cart.splice(index, 1)
	updateCartUI()
}

function checkoutWhatsApp() {
	if (cart.length === 0) return alert('Корзина пуста!')
	const isKaspiRed = document.getElementById('kaspi-red-checkbox')?.checked
	let message = '🛒 *Здравствуйте!*\n\n'
	cart.forEach((item, i) => {
		message += `${i + 1}. ${item.name} (${item.version}) — ${item.price.toLocaleString()} ₸\n`
	})
	const total = cart.reduce((sum, item) => sum + item.price, 0)
	message += `\n*Итого: ${total.toLocaleString()} ₸*`
	if (isKaspiRed) message += '\n\n🔴 *Оплата: Kaspi Red/Рассрочка*'
	window.open(
		`https://wa.me/${PHONE_NUMBER}?text=${encodeURIComponent(message)}`,
		'_blank',
	)
}

// 6. КАТАЛОГ КОМБО
function showComboCatalog() {
	document.getElementById('sub-menu').style.display = 'none'
	const combo = document.getElementById('combo-catalog')
	if (combo) {
		combo.style.display = 'block'
		window.scrollTo({ top: combo.offsetTop - 80, behavior: 'smooth' })
	}
}

function hideComboCatalog() {
	document.getElementById('combo-catalog').style.display = 'none'
	document.getElementById('sub-menu').style.display = 'flex'
}

// Инициализация интерфейса при загрузке
updateCartUI()

function toggleMobileMenu() {
	const menu = document.getElementById('nav-menu')
	// Проверяем ширину экрана, чтобы не срабатывало на ПК
	if (window.innerWidth <= 900) {
		menu.classList.toggle('active')
	}
}

// Закрывать меню при клике вне его области (по желанию)
document.addEventListener('click', e => {
	const menu = document.getElementById('nav-menu')
	const btn = document.querySelector('.mobile-menu-btn')
	if (
		menu.classList.contains('active') &&
		!menu.contains(e.target) &&
		!btn.contains(e.target)
	) {
		menu.classList.remove('active')
	}
})
