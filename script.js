document.addEventListener('DOMContentLoaded', function () {

    // ---- Scroll Reveal (Fade-Up) Animation ----
    // Purpose: Guide user attention to content as they scroll, establishing visual hierarchy
    // MOTION dial: 2 (scroll-reveal)
    // Respects prefers-reduced-motion; no animation >5s, so no pause control needed
    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var scrollObserver = null;

    (function () {
        // If reduced motion, make all fade-in elements immediately visible
        if (prefersReducedMotion) {
            document.querySelectorAll('.fade-in, .reveal').forEach(function (el) {
                el.classList.add('visible');
            });
            return;
        }

        scrollObserver = new IntersectionObserver(function (entries) {
            // Stagger only within this batch: elements entering the viewport
            // together get 30ms steps; one scrolled in alone shows with no delay
            var batch = entries.filter(function (e) { return e.isIntersecting; })
                .sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });

            batch.forEach(function (entry, i) {
                entry.target.style.transitionDelay = (i * 30) + 'ms';
                entry.target.classList.add('visible');
                scrollObserver.unobserve(entry.target);
            });
        }, {
            root: null,
            rootMargin: '0px 0px -10% 0px',
            threshold: 0
        });

        // Observe all fade-in elements (meaningful content sections, not every div)
        // Hero elements are included - they're in viewport on load so IntersectionObserver triggers immediately
        document.querySelectorAll('.fade-in, .reveal').forEach(function (el) {
            scrollObserver.observe(el);
        });
    })();

    // ---- Mobile Hamburger Menu ----
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('nav-menu');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', function () {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
            document.body.style.overflow = navMenu.classList.contains('active') ? 'hidden' : '';
        });

        // Close menu when clicking a link
        document.querySelectorAll('.nav-link').forEach(function (link) {
            link.addEventListener('click', function () {
                if (navMenu.classList.contains('active')) {
                    navMenu.classList.add('fading-out');
                    setTimeout(() => {
                        hamburger.classList.remove('active');
                        navMenu.classList.remove('active');
                        navMenu.classList.remove('fading-out');
                        document.body.style.overflow = '';
                    }, 400); // Matches .fade-out transition time
                }
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function (e) {
            if (!hamburger.contains(e.target) && !navMenu.contains(e.target) && navMenu.classList.contains('active')) {
                navMenu.classList.add('fading-out');
                setTimeout(() => {
                    hamburger.classList.remove('active');
                    navMenu.classList.remove('active');
                    navMenu.classList.remove('fading-out');
                    document.body.style.overflow = '';
                }, 400); // Matches .fade-out transition time
            }
        });
    }

    // ---- Navbar Scroll Effect ----
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', function () {
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    });

    // ---- Back to Top Button ----
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', function () {
            if (window.scrollY > 400) {
                backToTop.classList.add('visible');
            } else {
                backToTop.classList.remove('visible');
            }
        });

        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // ---- Recipe Category Filter ----
    const filterBtns = document.querySelectorAll('.filter-btn');
    const recipeCards = document.querySelectorAll('.recipe-card-full');
    const recipeCount = document.getElementById('recipeCount');
    const recipeEmpty = document.getElementById('recipeEmpty');
    const recipesGrid = document.querySelector('.recipes-grid');

    // Data resep lengkap (semua 38 resep)
    const allRecipes = [
        'mie-aceh', 'arsik-ikan', 'rendang', 'gulai-ikan-patin', 'mie-tarempa',
        'gulai-tepek-ikan', 'pempek', 'pendap', 'seruit', 'lempah-kuning',
        'kerak-telor', 'batagor', 'lumpia-semarang', 'gudeg', 'rawon',
        'sate-bandeng', 'ayam-betutu', 'ayam-taliwang', 'sei-sapi', 'bubur-pedas',
        'juhu-umbut-rotan', 'soto-banjar', 'ayam-cincane', 'nasi-subut', 'tinutuan',
        'kaledo', 'coto-makassar', 'sinonggi', 'binte-biluhuta', 'jepa',
        'papeda-kuah-kuning', 'gohu-ikan', 'ikan-bakar-manokwari', 'ikan-kuah-asam',
        'papeda', 'sagu-lempeng', 'ikan-bakar-rica', 'ikan-panggang-sayur-lokal'
    ];

    // Initial display: all 38 resep
    let displayedCount = allRecipes.length;

    // Filter and show recipes (show all matching recipes)
    function filterAndDisplay(filter = 'semua', searchTerm = '') {
        // Reset active state on filter buttons when using search
        if (searchTerm.trim() !== '' && filter !== 'semua') {
            filterBtns.forEach(function (b) { b.classList.remove('active'); });
            document.querySelector('.filter-btn[data-filter="semua"]').classList.add('active');
        }

        let count = 0;
        let visibleIndex = 0;
        const searchLower = searchTerm.toLowerCase().trim();

        recipeCards.forEach(function (card, index) {
            const category = card.getAttribute('data-category');
            const cardTitle = card.querySelector('.recipe-card-title').textContent.toLowerCase();
            const cardId = card.id.toLowerCase();

            // Check category match
            const categoryMatch = filter === 'semua' || category === filter;

            // Check search match
            const searchMatch = searchLower === '' ||
                                cardTitle.includes(searchLower) ||
                                cardId.includes(searchLower);

            if (categoryMatch && searchMatch) {
                card.classList.remove('hidden');
                card.style.display = '';
                count++;
                visibleIndex++;
            } else {
                card.classList.add('hidden');
                card.style.display = 'none';
            }
        });

        if (recipeCount) {
            recipeCount.textContent = count;
        }

        // Show empty message if no recipes match
        if (recipeEmpty) {
            recipeEmpty.hidden = count !== 0;
        }

        // Update stagger classes based on visible count
        updateStaggerClasses();

        // Trigger fade-in animation for newly visible cards
        triggerCardFadeIn();
    }

    // Initial filter - show all recipes
    filterAndDisplay('semua');

    // Filter button click handler
    filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            // Update active state
            filterBtns.forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');

            var filter = btn.getAttribute('data-filter');
            const searchInput = document.getElementById('recipeSearch');
            const searchTerm = searchInput ? searchInput.value : '';
            filterAndDisplay(filter, searchTerm);
        });
    });

    // Search input handler
    const searchInput = document.getElementById('recipeSearch');
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            const searchTerm = this.value;
            const activeFilter = document.querySelector('.filter-btn.active');
            const filter = activeFilter ? activeFilter.getAttribute('data-filter') : 'semua';
            filterAndDisplay(filter, searchTerm);
        });
    }

    // Update stagger classes based on visible count
    function updateStaggerClasses() {
        // Get all visible recipe cards
        const visibleCards = Array.from(recipeCards).filter(card => {
            return !card.classList.contains('hidden') && card.style.display !== 'none';
        });

        // Remove existing rec classes (up to rec-38)
        for (let i = 1; i <= 38; i++) {
            recipeCards.forEach(function (card) {
                card.classList.remove('rec-' + i);
            });
        }

        // Add new stagger classes with 30ms increments (0ms-1110ms for 38 cards)
        for (let i = 0; i < visibleCards.length && i < 38; i++) {
            if (visibleCards[i]) {
                visibleCards[i].classList.add('rec-' + (i + 1));
            }
        }
    }

    // Restart the fade-up for cards in view after filtering; cards below
    // the fold go back to the scroll observer so they still animate
    function triggerCardFadeIn() {
        const visibleCards = Array.from(recipeCards).filter(card => {
            return !card.classList.contains('hidden') && card.style.display !== 'none';
        });

        visibleCards.forEach(function (card) {
            card.classList.remove('visible');
            card.style.transitionDelay = '';
        });

        // Force reflow so removing .visible resets the transition
        visibleCards.forEach(function (card) {
            void card.offsetWidth;
        });

        visibleCards.forEach(function (card) {
            if (prefersReducedMotion) {
                card.classList.add('visible');
            } else if (card.getBoundingClientRect().top < window.innerHeight) {
                card.classList.add('visible');
            } else if (scrollObserver) {
                scrollObserver.observe(card);
            }
        });
    }

    // ---- Recipe Detail Modal ----
    var recipeData = {
        'mie-aceh': {
            title: 'Mie Aceh',
            desc: 'Mi kuning berbumbu rempah pekat, biasanya disajikan dengan daging atau seafood dan rasa pedas gurih.',
            time: '35 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 35.000 - 50.000',
            ingredients: [
                '400 g mi kuning basah',
                '150 g daging sapi/ayam atau udang',
                '2 sdm minyak',
                '100 g kol, iris',
                '1 tomat, potong',
                '2 sdm kecap',
                '2 sdt kari bubuk',
                'Bumbu halus: 5 bawang merah, 3 bawang putih, 3 cabai merah, 2 cm jahe, 2 kemiri',
                'Garam, merica, daun bawang'
            ],
            steps: [
                'Tumis bumbu halus sampai harum.',
                'Masukkan protein pilihan, aduk hingga matang.',
                'Tambahkan tomat, kol, kecap, kari bubuk dan sedikit air.',
                'Masukkan mi, aduk sampai bumbu merata dan mi panas.',
                'Koreksi rasa, taburi daun bawang.'
            ],
            tips: '?'
        },
        'arsik-ikan': {
            title: 'Arsik Ikan',
            desc: 'Ikan dimasak perlahan dengan bumbu khas Batak, termasuk andaliman dan kecombrang, menghasilkan rasa gurih, segar, dan aromatik.',
            time: '50 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 45.000 - 65.000',
            ingredients: [
                '1 ekor ikan mas (700 g)',
                '2 batang serai',
                '2 bunga kecombrang (opsional)',
                '2 cm lengkuas, 2 cm kunyit',
                'Bumbu halus: 6 bawang merah, 4 bawang putih, 4 cabai, 3 kemiri',
                '1 sdt andaliman (jika tersedia)',
                'Daun jeruk, garam, 500 ml air'
            ],
            steps: [
                'Bersihkan ikan dan lumuri sedikit garam.',
                'Haluskan bumbu, lalu campur dengan serai, lengkuas, daun jeruk dan kecombrang.',
                'Susun ikan di panci, tuang bumbu dan air.',
                'Masak dengan api kecil hingga ikan matang dan kuah menyusut; jangan sering dibolak-balik.',
                'Sajikan hangat.'
            ],
            tips: '?'
        },
        'rendang': {
            title: 'Rendang',
            desc: 'Daging sapi dimasak dalam santan dan rempah hingga bumbu pekat, harum, dan meresap.',
            time: '2–3 jam',
            difficulty: 'Sulit',
            servings: '4 Porsi',
            price: 'Rp 75.000 - 100.000',
            ingredients: [
                '500 g daging sapi, potong',
                '700 ml santan',
                '1 batang serai, daun jeruk, daun kunyit',
                'Bumbu halus: 8 bawang merah, 5 bawang putih, 5 cabai, 3 cm jahe, 3 cm lengkuas, 3 cm kunyit, 3 kemiri',
                '1 sdt ketumbar, garam'
            ],
            steps: [
                'Masukkan santan, bumbu halus, serai dan daun ke panci.',
                'Aduk di atas api sedang sampai santan mulai mendidih.',
                'Masukkan daging; kecilkan api.',
                'Masak sesekali diaduk hingga kuah mengental dan daging empuk (lebih lama untuk rendang kering).',
                'Cicipi dan sajikan.'
            ],
            tips: '?'
        },
        'gulai-ikan-patin': {
            title: 'Gulai Ikan Patin',
            desc: 'Gulai berkuah santan dengan ikan patin, rasa gurih, sedikit asam, dan wangi kunyit serta serai.',
            time: '40 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 45.000 - 60.000',
            ingredients: [
                '500 g ikan patin',
                '400 ml santan',
                '1 tomat',
                '2 batang serai, daun kunyit/jeruk',
                'Bumbu halus: 5 bawang merah, 3 bawang putih, 3 cm kunyit, 2 cm jahe, 3 cabai',
                '1 sdm asam jawa, garam'
            ],
            steps: [
                'Lumuri ikan dengan sedikit garam dan asam jawa, diamkan 10 menit.',
                'Tumis bumbu halus dan serai hingga harum.',
                'Tuang santan, aduk perlahan hingga hangat.',
                'Masukkan ikan dan tomat; masak perlahan hingga ikan matang.',
                'Jaga agar santan tidak pecah, lalu sajikan.'
            ],
            tips: '?'
        },
        'mie-tarempa': {
            title: 'Mie Tarempa',
            desc: 'Mi khas Kepulauan Riau dengan ikan, cabai, dan kuah atau tumisan yang gurih pedas.',
            time: '30 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 30.000 - 45.000',
            ingredients: [
                '400 g mi telur',
                '150 g ikan tongkol suwir',
                '1 tomat, 100 g tauge',
                '2 sdm kecap, 1 sdm saus',
                'Bumbu: 4 bawang merah, 3 bawang putih, 3 cabai',
                'Daun bawang, garam, minyak'
            ],
            steps: [
                'Tumis bumbu cincang hingga harum.',
                'Masukkan ikan suwir, tomat dan kecap.',
                'Tambahkan sedikit air dan mi.',
                'Aduk hingga mi lunak dan bumbu meresap.',
                'Masukkan tauge dan daun bawang menjelang akhir.'
            ],
            tips: '?'
        },
        'gulai-tepek-ikan': {
            title: 'Gulai Tepek Ikan',
            desc: 'Adonan ikan dan sagu dibentuk pipih, lalu disajikan dalam kuah gulai santan berbumbu.',
            time: '50 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 40.000 - 55.000',
            ingredients: [
                '300 g ikan tenggiri giling',
                '150 g tepung sagu',
                '1 putih telur (opsional)',
                '400 ml santan',
                'Bumbu kuah: 5 bawang merah, 3 bawang putih, 2 cm kunyit, 2 cm jahe, 3 cabai',
                'Serai, garam'
            ],
            steps: [
                'Campur ikan, sagu, putih telur dan garam; uleni ringan.',
                'Bentuk adonan pipih, rebus hingga mengapung dan matang; tiriskan.',
                'Tumis bumbu kuah hingga harum, tambahkan serai dan santan.',
                'Masak kuah sambil diaduk perlahan.',
                'Masukkan tepek ikan, hangatkan dan sajikan.'
            ],
            tips: '?'
        },
        'pempek': {
            title: 'Pempek',
            desc: 'Olahan ikan dan sagu yang kenyal, biasanya disantap bersama kuah cuko asam manis pedas.',
            time: '60 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 45.000 - 65.000',
            ingredients: [
                '300 g ikan tenggiri giling',
                '200 g sagu tapioka',
                '100 ml air dingin',
                '1 sdt garam',
                'Cuko: 150 g gula merah, 300 ml air, 3 sdm cuka/asam, 4 bawang putih, cabai sesuai selera'
            ],
            steps: [
                'Aduk ikan, air dingin dan garam hingga tercampur.',
                'Masukkan sagu sedikit demi sedikit, aduk sampai bisa dibentuk (jangan terlalu diuleni).',
                'Bentuk lenjer kecil; rebus sampai mengapung dan matang.',
                'Untuk cuko, rebus gula, air, bawang, cabai dan asam; saring.',
                'Potong pempek, goreng bila suka, lalu sajikan dengan cuko.'
            ],
            tips: '?'
        },
        'pendap': {
            title: 'Pendap',
            desc: 'Ikan berbumbu dibungkus daun talas atau daun pisang dan dimasak lama hingga bumbu meresap.',
            time: '2 jam',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 40.000 - 55.000',
            ingredients: [
                '500 g ikan (kembung/tongkol)',
                'Daun talas atau daun pisang untuk membungkus',
                'Bumbu: 6 bawang merah, 4 bawang putih, 5 cabai, 2 cm kunyit, 2 cm jahe, 2 cm lengkuas',
                '1 batang serai, garam, sedikit kelapa parut'
            ],
            steps: [
                'Bersihkan ikan dan siapkan bumbu halus.',
                'Campur bumbu dengan kelapa parut; balurkan pada ikan.',
                'Bungkus rapat menggunakan daun yang tersedia, ikat.',
                'Kukus atau rebus perlahan sekitar 1,5–2 jam hingga matung dan bumbu meresap.',
                'Buka bungkus saat akan disajikan.'
            ],
            tips: '?'
        },
        'seruit': {
            title: 'Seruit',
            desc: 'Ikan bakar yang disantap bersama sambal terasi dan lalapan; dapat ditambah tempoyak untuk cita rasa khas.',
            time: '40 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 35.000 - 50.000',
            ingredients: [
                '600 g ikan nila/patin',
                '1 sdm air jeruk',
                'Sambal: 5 cabai, 2 bawang merah, 1 tomat, 1 sdt terasi matang, garam',
                'Lalapan (timun, kemangi)',
                '2 sdm tempoyak (opsional)'
            ],
            steps: [
                'Lumuri ikan dengan garam dan jeruk; diamkan 10 menit.',
                'Bakar atau panggang ikan hingga matang.',
                'Ulek bahan sambal hingga kasar.',
                'Campurkan tempoyak bila digunakan.',
                'Sajikan ikan, sambal dan lalapan bersama.'
            ],
            tips: '?'
        },
        'lempah-kuning': {
            title: 'Lempah Kuning',
            desc: 'Sup ikan berkuah kuning segar dengan kunyit, cabai, dan asam, populer di Bangka-Belitung.',
            time: '35 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 40.000 - 55.000',
            ingredients: [
                '500 g ikan tenggiri/kakap',
                '700 ml air',
                '1 buah nanas kecil atau 1 tomat',
                'Bumbu: 5 bawang merah, 3 bawang putih, 3 cm kunyit, 5 cabai',
                '2 sdm air asam, serai, garam'
            ],
            steps: [
                'Haluskan bumbu dan tumis hingga harum.',
                'Didihkan air bersama serai dan bumbu.',
                'Masukkan ikan dan nanas/tomat.',
                'Tambahkan air asam serta garam; masak hingga ikan matang.',
                'Sajikan selagi hangat.'
            ],
            tips: '?'
        },
        'kerak-telor': {
            title: 'Kerak Telor',
            desc: 'Jajanan khas Betawi dari beras ketan, telur, ebi, dan kelapa sangrai yang dimasak hingga gurih.',
            time: '40 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 25.000 - 35.000',
            ingredients: [
                '200 g beras ketan, rendam 2 jam',
                '4 telur',
                '3 sdm ebi, sangrai dan haluskan',
                '100 g kelapa parut, sangrai',
                'Bawang goreng, garam, merica'
            ],
            steps: [
                'Tiriskan ketan, kukus 15 menit.',
                'Panaskan wajan kecil; masukkan ketan dan sedikit air, ratakan.',
                'Tambahkan telur, ebi, garam dan merica; aduk lalu ratakan.',
                'Masak sampai bagian bawah kering dan matang.',
                'Taburi kelapa sangrai dan bawang goreng.'
            ],
            tips: '?'
        },
        'batagor': {
            title: 'Batagor',
            desc: 'Tahu dan adonan ikan dibentuk, digoreng, lalu disajikan dengan saus kacang gurih.',
            time: '45 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 35.000 - 50.000',
            ingredients: [
                '200 g ikan tenggiri giling',
                '150 g tepung tapioka',
                '4 tahu putih, potong',
                '2 daun bawang',
                'Bumbu: 3 bawang putih, garam, merica',
                'Saus: 150 g kacang tanah, 2 cabai, 2 sdm kecap, air, jeruk limau'
            ],
            steps: [
                'Campur ikan, tapioka, daun bawang dan bumbu.',
                'Isi tahu dengan adonan.',
                'Goreng tahu dan adonan hingga matang keemasan.',
                'Haluskan kacang, cabai dan bawang; masak dengan air dan kecap hingga kental.',
                'Sajikan batagor dengan saus kacang dan jeruk limau.'
            ],
            tips: '?'
        },
        'lumpia-semarang': {
            title: 'Lumpia Semarang',
            desc: 'Kulit tipis berisi rebung, telur, dan ayam/udang dengan rasa manis gurih.',
            time: '45 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 30.000 - 45.000',
            ingredients: [
                '8 kulit lumpia',
                '300 g rebung rebus, iris',
                '100 g ayam suwir atau udang',
                '2 telur',
                '4 bawang putih, 3 bawang merah',
                '2 sdm kecap, garam, merica'
            ],
            steps: [
                'Tumis bawang hingga harum.',
                'Masukkan ayam/udang dan rebung; bumbui kecap, garam dan merica.',
                'Tambahkan telur, aduk hingga matang; dinginkan isi.',
                'Isi kulit lumpia, lipat dan rekatkan.',
                'Goreng hingga renyah atau sajikan versi basah.'
            ],
            tips: '?'
        },
        'gudeg': {
            title: 'Gudeg',
            desc: 'Nangka muda dimasak lama bersama santan, gula, dan rempah hingga manis gurih serta berwarna cokelat.',
            time: '2 jam',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 35.000 - 50.000',
            ingredients: [
                '700 g nangka muda',
                '500 ml santan',
                '5 telur rebus (opsional)',
                '6 bawang merah, 4 bawang putih, 4 kemiri',
                '2 sdm gula merah, daun salam, lengkuas, garam'
            ],
            steps: [
                'Rebus nangka hingga agak empuk, tiriskan.',
                'Haluskan bawang dan kemiri; masukkan ke panci bersama nangka.',
                'Tambahkan santan, gula merah, salam, lengkuas dan garam.',
                'Masak api kecil hingga nangka empuk dan kuah menyusut; aduk sesekali.',
                'Sajikan dengan telur rebus atau nasi.'
            ],
            tips: '?'
        },
        'rawon': {
            title: 'Rawon',
            desc: 'Sup daging berkuah hitam khas keluak, dengan rasa gurih dan aroma rempah.',
            time: '90 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 65.000 - 85.000',
            ingredients: [
                '500 g daging sapi',
                '1,2 liter air',
                '4 buah keluak (isi, rendam bila perlu)',
                '6 bawang merah, 4 bawang putih, 2 cm kunyit, 2 cm jahe, 3 kemiri',
                'Serai, daun jeruk, tauge pendek, garam'
            ],
            steps: [
                'Rebus daging hingga empuk; simpan kaldunya.',
                'Haluskan keluak dan bumbu lain.',
                'Tumis bumbu bersama serai dan daun jeruk sampai harum.',
                'Masukkan bumbu ke kaldu, potong daging dan masukkan kembali.',
                'Didihkan sebentar; sajikan dengan tauge.'
            ],
            tips: '?'
        },
        'sate-bandeng': {
            title: 'Sate Bandeng',
            desc: 'Bandeng berbumbu yang diolah tanpa duri besar, dibentuk kembali dan dipanggang hingga harum.',
            time: '60 menit',
            difficulty: 'Sulit',
            servings: '4 Porsi',
            price: 'Rp 40.000 - 60.000',
            ingredients: [
                '2 bandeng ukuran sedang',
                '1 telur',
                '100 g kelapa parut',
                'Bumbu: 5 bawang merah, 3 bawang putih, 3 cabai, 2 cm kunyit, 2 kemiri',
                'Garam, gula, daun pisang'
            ],
            steps: [
                'Bersihkan bandeng dan keluarkan daging dengan hati-hati; pisahkan duri.',
                'Tumis bumbu halus, campurkan dengan daging ikan, kelapa dan telur.',
                'Masukkan adonan ke kulit bandeng atau bentuk memanjang.',
                'Bungkus/oles daun, panggang sambil dibalik hingga matang.',
                'Sajikan hangat.'
            ],
            tips: '?'
        },
        'ayam-betutu': {
            title: 'Ayam Betutu',
            desc: 'Ayam berbumbu base genep yang dimasak perlahan hingga empuk dan kaya aroma rempah.',
            time: '2 jam',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 60.000 - 80.000',
            ingredients: [
                '1 ekor ayam (1 kg)',
                'Bumbu: 8 bawang merah, 6 bawang putih, 5 cabai, 3 cm kunyit, 3 cm jahe, 3 cm lengkuas, 4 kemiri',
                '2 batang serai, daun jeruk, garam',
                'Daun pisang (opsional)'
            ],
            steps: [
                'Haluskan bumbu dan tumis hingga harum.',
                'Lumuri ayam dengan bumbu hingga bagian dalam dan luar.',
                'Tambahkan serai dan daun jeruk; bungkus daun pisang bila tersedia.',
                'Kukus atau panggang tertutup sampai ayam matang dan empuk.',
                'Buka bungkus, sajikan bersama nasi.'
            ],
            tips: '?'
        },
        'ayam-taliwang': {
            title: 'Ayam Taliwang',
            desc: 'Ayam bakar dengan sambal khas yang pedas, gurih, dan beraroma kemangi atau terasi.',
            time: '55 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 45.000 - 65.000',
            ingredients: [
                '1 ekor ayam kecil atau 700 g potongan ayam',
                'Bumbu: 6 bawang merah, 4 bawang putih, 5 cabai merah, 2 tomat, 1 sdt terasi',
                '2 sdm minyak, garam, gula',
                'Jeruk limau'
            ],
            steps: [
                'Belah ayam agar lebih cepat matang, lumuri garam.',
                'Tumis bumbu halus hingga matang dan harum.',
                'Oleskan bumbu pada ayam; masak dengan panggangan atau wajan hingga matang.',
                'Oles bumbu beberapa kali selama memasak.',
                'Sajikan dengan perasan jeruk limau.'
            ],
            tips: '?'
        },
        'sei-sapi': {
            title: 'Se\'i Sapi',
            desc: 'Daging sapi berbumbu yang dimasak perlahan dengan aroma asap; versi rumahan memakai panggangan atau oven.',
            time: '45 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 65.000 - 90.000',
            ingredients: [
                '500 g daging sapi iris tipis',
                '2 sdt garam, 1 sdt lada',
                '2 sdt bawang putih bubuk atau 3 siung bawang putih',
                '1 sdm minyak',
                'Sambal matah sederhana: bawang merah, cabai, jeruk, minyak'
            ],
            steps: [
                'Bumbui daging dengan garam, lada dan bawang; diamkan 20 menit di kulkas.',
                'Panggang daging hingga matang dan sedikit beraroma bakar.',
                'Untuk rasa asap, gunakan alat panggang yang aman dan ventilasi baik; tanpa perlu menambahkan bahan berbahaya.',
                'Iris jika potongan besar.',
                'Sajikan dengan sambal dan nasi.'
            ],
            tips: '?'
        },
        'bubur-pedas': {
            title: 'Bubur Pedas',
            desc: 'Bubur beras dengan sayuran, rempah, dan kelapa sangrai; rasa hangat, gurih, dan sedikit pedas.',
            time: '60 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 25.000 - 40.000',
            ingredients: [
                '150 g beras',
                '100 g kelapa parut, sangrai',
                '1 ikat kangkung, 1 ikat pakis (opsional), 1 wortel',
                'Bumbu: 4 bawang merah, 3 bawang putih, 2 cabai, kunyit',
                '1,5 liter air, garam, daun kesum (opsional)'
            ],
            steps: [
                'Sangrai beras hingga kekuningan, lalu tumbuk kasar.',
                'Tumis bumbu halus hingga harum.',
                'Rebus beras tumbuk dengan air hingga menjadi bubur.',
                'Masukkan kelapa sangrai dan sayuran; masak hingga sayuran lunak.',
                'Bumbui dan sajikan.'
            ],
            tips: '?'
        },
        'juhu-umbut-rotan': {
            title: 'Juhu Umbut Rotan',
            desc: 'Sayur tradisional dari umbut rotan yang dimasak dengan santan dan bumbu, memiliki rasa khas dan tekstur lembut.',
            time: '45 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 30.000 - 45.000',
            ingredients: [
                '300 g umbut rotan siap olah (atau rebung sebagai alternatif)',
                '400 ml santan',
                'Bumbu: 4 bawang merah, 3 bawang putih, 2 cm kunyit, 2 cabai',
                'Serai, garam, ikan/ayam suwir (opsional)'
            ],
            steps: [
                'Bersihkan dan iris umbut rotan; gunakan umbut yang sudah aman diolah.',
                'Tumis bumbu halus dan serai.',
                'Tambahkan santan dan umbut.',
                'Masak dengan api kecil hingga umbut empuk; aduk agar santan tidak pecah.',
                'Bumbui dan sajikan.'
            ],
            tips: '?'
        },
        'soto-banjar': {
            title: 'Soto Banjar',
            desc: 'Soto ayam berkuah bening kekuningan dengan aroma rempah, biasanya disajikan bersama perkedel atau telur.',
            time: '60 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 40.000 - 55.000',
            ingredients: [
                '500 g ayam',
                '1,5 liter air',
                'Bumbu: 5 bawang merah, 4 bawang putih, 2 cm jahe, 3 kemiri, 1 sdt ketumbar',
                'Kayu manis, cengkap, kapulaga, daun bawang',
                'Soun, telur rebus, perkedel (opsional)'
            ],
            steps: [
                'Rebus ayam hingga matang; angkat dan suwir, simpan kaldu.',
                'Tumis bumbu halus dan rempah utuh hingga harum.',
                'Masukkan bumbu ke kaldu, didihkan perlahan.',
                'Masukkan ayam suwir, koreksi rasa.',
                'Sajikan dengan soun, telur dan daun bawang.'
            ],
            tips: '?'
        },
        'ayam-cincane': {
            title: 'Ayam Cincane',
            desc: 'Ayam berbumbu merah khas Samarinda, dimasak hingga bumbu meresap lalu dipanggang atau dibakar.',
            time: '55 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 45.000 - 65.000',
            ingredients: [
                '700 g ayam',
                'Bumbu: 6 bawang merah, 4 bawang putih, 5 cabai merah, 2 cm jahe, 2 cm lengkuas',
                '2 sdm kecap, 1 sdm gula merah',
                'Serai, daun salam, garam'
            ],
            steps: [
                'Tumis bumbu halus bersama serai dan daun salam.',
                'Masukkan ayam dan kecap, aduk hingga terbalut.',
                'Tambahkan sedikit air, ungkep sampai ayam matang.',
                'Panggang ayam sebentar hingga harum dan sedikit kecokelatan.',
                'Sajikan.'
            ],
            tips: '?'
        },
        'nasi-subut': {
            title: 'Nasi Subut',
            desc: 'Nasi berwarna ungu dari campuran ubi ungu, sering disajikan dengan lauk sederhana dan sayuran.',
            time: '40 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 25.000 - 40.000',
            ingredients: [
                '300 g beras',
                '200 g ubi ungu, potong dadu',
                '500 ml air (sesuaikan beras)',
                '1 batang serai, garam',
                'Lauk pelengkap: ikan/ayam sederhana'
            ],
            steps: [
                'Cuci beras dan ubi.',
                'Masukkan beras, ubi, air, serai dan sedikit garam ke rice cooker atau panci.',
                'Masak hingga nasi matang dan ubi empuk.',
                'Aduk perlahan agar warna ubi menyatu.',
                'Sajikan bersama lauk.'
            ],
            tips: '?'
        },
        'tinutuan': {
            title: 'Tinutuan (Bubur Manado)',
            desc: 'Bubur nasi dengan labu, jagung, dan sayuran hijau, dikenal sebagai sarapan hangat yang kaya sayur.',
            time: '50 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 25.000 - 40.000',
            ingredients: [
                '150 g beras',
                '200 g labu kuning',
                '1 jagung, pipil',
                '1 ikat bayam/kangkung',
                'Daun kemangi, 1 batang serai',
                '1,5 liter air, garam'
            ],
            steps: [
                'Rebus beras dengan air dan serai hingga mulai menjadi bubur.',
                'Masukkan labu dan jagung; masak sampai lunak.',
                'Tambahkan sayuran hijau dan kemangi.',
                'Aduk hingga semua bahan matang dan bubur lembut.',
                'Bumbui dan sajikan.'
            ],
            tips: '?'
        },
        'kaledo': {
            title: 'Kaledo',
            desc: 'Sup tulang kaki sapi dengan kuah asam pedas yang segar; sajian khas Donggala/Palu.',
            time: '2 jam',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 65.000 - 90.000',
            ingredients: [
                '700 g tulang kaki sapi',
                '1,5 liter air',
                '5 cabai rawit',
                '2 sdm asam jawa',
                '2 bawang putih, garam',
                'Jeruk nipis, daun bawang'
            ],
            steps: [
                'Rebus tulang hingga empuk; gunakan panci presto bila ada sesuai petunjuk alat.',
                'Ulek cabai, bawang dan garam.',
                'Masukkan bumbu serta asam jawa ke kuah.',
                'Masak hingga rasa menyatu dan kuah segar.',
                'Sajikan dengan jeruk nipis dan nasi.'
            ],
            tips: '?'
        },
        'coto-makassar': {
            title: 'Coto Makassar',
            desc: 'Sup daging dan jeroan (opsional) dengan kuah kacang serta rempah yang kaya, disajikan dengan ketupat atau nasi.',
            time: '90 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 60.000 - 80.000',
            ingredients: [
                '500 g daging sapi',
                '1,5 liter air',
                '100 g kacang tanah sangrai',
                'Bumbu: 6 bawang merah, 4 bawang putih, 3 kemiri, 2 cm jahe',
                'Ketumbar, jintan, serai, daun salam, garam'
            ],
            steps: [
                'Rebus daging hingga empot, potong kecil dan simpan kaldu.',
                'Haluskan kacang dan bumbu; tumis hingga harum.',
                'Masukkan tumisan ke kaldu, aduk rata.',
                'Masukkan daging dan masak hingga kuah beraroma.',
                'Sajikan dengan daun bawang, jeruk dan ketupat/nasi.'
            ],
            tips: '?'
        },
        'sinonggi': {
            title: 'Sinonggi',
            desc: 'Makanan berbahan sagu yang disiram air panas hingga menjadi papeda kental, disantap bersama kuah ikan atau sayur.',
            time: '35 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 30.000 - 45.000',
            ingredients: [
                '250 g sagu',
                '600–800 ml air panas',
                'Kuah ikan: 300 g ikan, 500 ml air, 1 tomat',
                'Bumbu kuah: 3 bawang merah, 2 bawang putih, kunyit, cabai, garam',
                'Jeruk nipis'
            ],
            steps: [
                'Larutkan sagu dengan sedikit air suhu ruang.',
                'Tuang air panas bertahap sambil diaduk sampai bening dan lengket.',
                'Untuk kuah, tumis bumbu; tambahkan air dan ikan.',
                'Masak ikan hingga matang, tambahkan tomat dan garam.',
                'Sajikan sinonggi bersama kuah ikan.'
            ],
            tips: '?'
        },
        'binte-biluhuta': {
            title: 'Binte Biluhuta',
            desc: 'Sup jagung khas Gorontalo dengan ikan atau udang, kelapa parut, dan rasa segar dari jeruk.',
            time: '35 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 30.000 - 45.000',
            ingredients: [
                '3 jagung manis, pipil',
                '150 g ikan tongkol suwir/udang',
                '100 g kelapa parut',
                '2 tomat',
                'Bumbu: 4 bawang merah, 3 cabai',
                'Daun kemangi, jeruk nipis, garam, 1 liter air'
            ],
            steps: [
                'Rebus jagung dalam air hingga empuk.',
                'Masukkan ikan/udang, tomat dan bumbu iris.',
                'Tambahkan kelapa parut; masak hingga protein matang.',
                'Masukkan kemangi dan garam.',
                'Sajikan dengan perasan jeruk.'
            ],
            tips: '?'
        },
        'jepa': {
            title: 'Jepa',
            desc: 'Roti pipih tradisional dari sagu dan kelapa, dipanggang di wajan datar; dapat disantap dengan ikan atau gula.',
            time: '30 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 20.000 - 30.000',
            ingredients: [
                '250 g tepung sagu',
                '150 g kelapa parut',
                '½ sdt garam',
                'Air secukupnya',
                'Pelengkap ikan panggang atau gula merah'
            ],
            steps: [
                'Campur sagu, kelapa dan garam.',
                'Percikkan air sedikit demi sedikit hingga adonan lembap dan bisa dipadatkan.',
                'Ambil adonan, pipihkan di wajan datar.',
                'Panggang dengan api kecil, balik hingga kedua sisi matang.',
                'Sajikan hangat dengan lauk atau gula.'
            ],
            tips: '?'
        },
        'papeda-kuah-kuning': {
            title: 'Papeda dan Ikan Kuah Kuning',
            desc: 'Papeda bertekstur kenyal dari sagu dipadukan dengan kuah ikan berbumbu kunyit, serai, dan jeruk.',
            time: '40 menit',
            difficulty: 'Sedang',
            servings: '4 Porsi',
            price: 'Rp 40.000 - 55.000',
            ingredients: [
                '250 g sagu',
                '600 ml air panas',
                '500 g ikan',
                'Bumbu kuah: 5 bawang merah, 3 bawang putih, 3 cm kunyit, 2 cabai',
                'Serai, tomat, daun kemangi, jeruk nipis, garam'
            ],
            steps: [
                'Larutkan sagu dengan sedikit air.',
                'Tuang air panas sambil diaduk sampai sagu bening dan lengket.',
                'Tumis bumbu kuah dan serai.',
                'Tambahkan air, masukkan ikan dan tomat; masak hingga matang.',
                'Tambahkan kemangi dan jeruk; sajikan bersama papeda.'
            ],
            tips: '?'
        },
        'gohu-ikan': {
            title: 'Gohu Ikan',
            desc: 'Olahan ikan segar berbumbu jeruk, cabai, bawang, dan kemangi; dikenal sebagai sashimi-style lokal, gunakan ikan sangat segar dan penanganan higienis.',
            time: '20 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 45.000 - 65.000',
            ingredients: [
                '300 g ikan tuna sangat segar, dinginkan',
                '3 bawang merah, iris',
                '5 cabai, iris',
                '2 sdm jeruk nipis',
                'Kemangi, garam',
                '2 sdm minyak panas (opsional)'
            ],
            steps: [
                'Pastikan ikan dibeli dari sumber terpercaya dan tetap dingin; jika ragu, masak ikan hingga matang.',
                'Potong ikan kecil, campur jeruk dan garam.',
                'Tambahkan bawang, cabai dan kemangi.',
                'Bila ingin versi matang, siram minyak panas lalu aduk, atau tumis sebentar.',
                'Sajikan segera.'
            ],
            tips: '?'
        },
        'ikan-bakar-manokwari': {
            title: 'Ikan Bakar Manokwari',
            desc: 'Ikan bakar yang disajikan dengan sambal cabai merah dan bawang yang pedas segar.',
            time: '40 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 45.000 - 65.000',
            ingredients: [
                '600 g ikan laut',
                '1 sdm jeruk nipis, garam',
                'Sambal: 8 cabai merah, 4 bawang merah, 1 tomat, garam',
                '1 sdm minyak'
            ],
            steps: [
                'Bersihkan ikan, lumuri jeruk dan garam.',
                'Panggang ikan hingga matang, balik secara hati-hati.',
                'Iris atau ulek kasar bahan sambal.',
                'Tambahkan minyak dan garam pada sambal.',
                'Sajikan sambal di atas ikan bakar.'
            ],
            tips: '?'
        },
        'ikan-kuah-asam': {
            title: 'Ikuah Asam',
            desc: 'Sup ikan segar dengan kuah bening, tomat, jeruk, dan rempah sederhana yang ringan.',
            time: '30 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 40.000 - 55.000',
            ingredients: [
                '500 g ikan kakap/kembung',
                '800 ml air',
                '2 tomat',
                '4 bawang merah, 2 bawang putih',
                '2 cm jahe, 2 cabai',
                'Jeruk nipis, kemangi, garam'
            ],
            steps: [
                'Didihkan air bersama bawang, jahe dan cabai.',
                'Masukkan ikan dan tomat.',
                'Masak perlahan hingga ikan matang.',
                'Tambahkan garam, jeruk nipis dan kemangi.',
                'Sajikan segera.'
            ],
            tips: '?'
        },
        'papeda': {
            title: 'Papeda',
            desc: 'Makanan pokok berbahan sagu yang dimasak dengan air panas hingga bening, kental, dan kenyal.',
            time: '15 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 15.000 - 25.000',
            ingredients: [
                '250 g tepung sagu',
                '600–800 ml air panas',
                '½ sdt garam',
                'Bumbu kuah: 5 bawang merah, 3 bawang putih, 3 cm kunyit, 2 cabai'
            ],
            steps: [
                'Larutkan sagu dengan sedikit air dingin hingga tidak bergerindil.',
                'Tuang air panas sedikit demi sedikit sambil terus diaduk.',
                'Aduk hingga berubah bening dan lengket.',
                'Tambahkan garam bila diperlukan.',
                'Santap selagi hangat dengan kuah ikan.'
            ],
            tips: '?'
        },
        'sagu-lempeng': {
            title: 'Sagu Lempeng',
            desc: 'Camilan sagu yang dipanggang dalam cetakan atau wajan hingga padat dan kering, cocok disantap dengan teh.',
            time: '35 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 20.000 - 30.000',
            ingredients: [
                '300 g tepung sagu',
                '100 g kelapa parut (opsional)',
                '½ sdt garam',
                'Air secukupnya',
                'Gula secukupnya bila suka'
            ],
            steps: [
                'Campur sagu, kelapa, garam dan gula.',
                'Percikkan air hingga adonan agak lembap, tidak basah.',
                'Tekan adonan pada cetakan atau wajan tebal.',
                'Panggang dengan api kecil hingga kering dan matang.',
                'Dinginkan sebentar lalu sajikan.'
            ],
            tips: '?'
        },
        'ikan-bakar-rica': {
            title: 'Ikan Bakar Rica',
            desc: 'Ikan bakar dengan sambal rica berbahan cabai, bawang, dan tomat yang kuat.',
            time: '40 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 40.000 - 60.000',
            ingredients: [
                '600 g ikan',
                '1 sdm jeruk nipis, garam',
                'Sambal: 6 cabai merah, 5 cabai rawit, 4 bawang merah, 2 bawang putih, 1 tomat',
                '2 sdm minyak'
            ],
            steps: [
                'Lumuri ikan dengan jeruk dan garam.',
                'Panggang ikan hingga matang.',
                'Tumis sambal iris/ulek hingga harum dan matang.',
                'Oleskan sambal pada ikan.',
                'Sajikan dengan nasi atau sagu.'
            ],
            tips: '?'
        },
        'ikan-panggang-sayur-lokal': {
            title: 'Udang/Ikan Panggang dengan Sayur Lokal',
            desc: 'Hidangan sederhana yang memadukan protein panggang dengan sayuran lokal; resep rumahan ini menyesuaikan bahan yang mudah ditemukan.',
            time: '35 menit',
            difficulty: 'Mudah',
            servings: '4 Porsi',
            price: 'Rp 35.000 - 50.000',
            ingredients: [
                '400 g ikan atau ayam',
                '2 ikat sayuran hijau (daun ubi/kangkung)',
                '3 bawang merah, 2 bawang putih',
                '1 tomat, 2 cabai',
                'Garam, minyak, jeruk'
            ],
            steps: [
                'Bumbui protein dengan garam dan jeruk.',
                'Panggang atau masak di wajan hingga matang.',
                'Tumis bawang, tomat dan cabai.',
                'Masukkan sayuran, tambahkan sedikit air, masak hingga layu.',
                'Sajikan protein dan sayur bersama.'
            ],
            tips: '?'
        },
    };

    // Open modal
    var detailBtns = document.querySelectorAll('.recipe-detail-btn');
    var modal = document.getElementById('recipeModal');
    var modalBody = document.getElementById('modalBody');
    var modalClose = document.getElementById('modalClose');
    var lastFocus = null;

    detailBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
            var recipeId = btn.getAttribute('data-recipe');
            var data = recipeData[recipeId];

            if (!data || !modal || !modalBody) return;

            // Gambar modal diambil dari gambar di kartu resep.
            // Jadi kalau foto asli nanti dipasang di kartu, modal ikut berubah otomatis.
            var card = btn.closest('.recipe-card-full');
            var cardImg = card ? card.querySelector('img') : null;
            var headerHtml = cardImg
                ? '<div class="modal-header-image">' +
                  '   <img src="' + cardImg.getAttribute('src') + '" alt="' + (cardImg.getAttribute('alt') || data.title) + '">' +
                  '</div>'
                : '<div class="modal-header-image"></div>';

            var ingredientsHtml = data.ingredients.map(function (item) {
                return '<li>' + item + '</li>';
            }).join('');

            var stepsHtml = data.steps.map(function (item) {
                return '<li>' + item + '</li>';
            }).join('');

            modalBody.innerHTML = '' +
                headerHtml +
                '<h2 class="modal-recipe-title">' + data.title + '</h2>' +
                '<p class="modal-recipe-desc">' + data.desc + '</p>' +
                '<div class="modal-meta">' +
                '   <div class="modal-meta-item"><span class="meta-label">Waktu</span><span class="meta-value">' + data.time + '</span></div>' +
                '   <div class="modal-meta-item"><span class="meta-label">Kesulitan</span><span class="meta-value">' + data.difficulty + '</span></div>' +
                '   <div class="modal-meta-item"><span class="meta-label">Porsi</span><span class="meta-value">' + data.servings + '</span></div>' +
                '   <div class="modal-meta-item"><span class="meta-label">Estimasi Biaya</span><span class="meta-value">' + data.price + '</span></div>' +
                '</div>' +
                '<h3 class="modal-section-title">Bahan-bahan</h3>' +
                '<ul class="modal-ingredients">' + ingredientsHtml + '</ul>' +
                '<h3 class="modal-section-title">Langkah Memasak</h3>' +
                '<ol class="modal-steps">' + stepsHtml + '</ol>' ;

            lastFocus = btn;
            modalBody.scrollTop = 0;
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            if (modalClose) modalClose.focus();
        });
    });

    // Close modal
    function closeModal() {
        if (!modal) return;
        modal.classList.remove('active');
        document.body.style.overflow = '';

        // Kalau dibuka lewat link beranda (resep.html#rendang), hapus #hash-nya
        if (window.location.hash && window.history && window.history.replaceState) {
            try {
                window.history.replaceState(null, '', window.location.pathname + window.location.search);
            } catch (err) { /* abaikan */ }
        }
        if (lastFocus) lastFocus.focus();
    }

    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    if (modal) {
        modal.addEventListener('click', function (e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }

    // Close modal on Escape key
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // ---- Link dari beranda ----
    // resep.html?kategori=minuman  -> langsung memfilter kategori
    // resep.html#rendang           -> langsung membuka detail resep
    var kategori = new URLSearchParams(window.location.search).get('kategori');
    if (kategori) {
        filterBtns.forEach(function (b) {
            if (b.getAttribute('data-filter') === kategori) b.click();
        });
    }

    var hashId = window.location.hash.slice(1);
    if (hashId) {
        detailBtns.forEach(function (b) {
            if (b.getAttribute('data-recipe') === hashId) b.click();
        });
    }

    // ---- Contact Form Validation ----
    var contactForm = document.getElementById('contactForm');
    var formSuccess = document.getElementById('formSuccess');
    var resetFormBtn = document.getElementById('resetFormBtn');

    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            var isValid = true;

            // Name validation
            var name = document.getElementById('name');
            var nameError = document.getElementById('nameError');
            if (name && nameError) {
                if (name.value.trim() === '') {
                    nameError.textContent = 'Nama tidak boleh kosong.';
                    name.classList.add('error');
                    isValid = false;
                } else if (name.value.trim().length < 3) {
                    nameError.textContent = 'Nama minimal 3 karakter.';
                    name.classList.add('error');
                    isValid = false;
                } else {
                    nameError.textContent = '';
                    name.classList.remove('error');
                }
            }

            // Email validation
            var email = document.getElementById('email');
            var emailError = document.getElementById('emailError');
            if (email && emailError) {
                var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (email.value.trim() === '') {
                    emailError.textContent = 'Email tidak boleh kosong.';
                    email.classList.add('error');
                    isValid = false;
                } else if (!emailRegex.test(email.value.trim())) {
                    emailError.textContent = 'Format email tidak valid.';
                    email.classList.add('error');
                    isValid = false;
                } else {
                    emailError.textContent = '';
                    email.classList.remove('error');
                }
            }

            // Subject validation
            var subject = document.getElementById('subject');
            var subjectError = document.getElementById('subjectError');
            if (subject && subjectError) {
                if (subject.value === '') {
                    subjectError.textContent = 'Silakan pilih subjek pesan.';
                    subject.classList.add('error');
                    isValid = false;
                } else {
                    subjectError.textContent = '';
                    subject.classList.remove('error');
                }
            }

            // Message validation
            var message = document.getElementById('message');
            var messageError = document.getElementById('messageError');
            if (message && messageError) {
                if (message.value.trim() === '') {
                    messageError.textContent = 'Pesan tidak boleh kosong.';
                    message.classList.add('error');
                    isValid = false;
                } else if (message.value.trim().length < 10) {
                    messageError.textContent = 'Pesan minimal 10 karakter.';
                    message.classList.add('error');
                    isValid = false;
                } else {
                    messageError.textContent = '';
                    message.classList.remove('error');
                }
            }

            if (isValid) {
                // Simulate form submission
                contactForm.style.display = 'none';
                if (formSuccess) formSuccess.style.display = 'block';
            }
        });

        // Clear error on input
        var formInputs = contactForm.querySelectorAll('.form-input');
        formInputs.forEach(function (input) {
            input.addEventListener('input', function () {
                this.classList.remove('error');
                var errorSpan = this.parentElement.querySelector('.form-error');
                if (errorSpan) errorSpan.textContent = '';
            });
        });
    }

    // Reset form
    if (resetFormBtn && contactForm && formSuccess) {
        resetFormBtn.addEventListener('click', function () {
            contactForm.reset();
            contactForm.style.display = 'block';
            formSuccess.style.display = 'none';
        });
    }

    // ---- FAQ Accordion ----
    var faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(function (item) {
        var question = item.querySelector('.faq-question');
        if (question) {
            question.addEventListener('click', function () {
                var isActive = item.classList.contains('active');

                // Close all other FAQ items
                faqItems.forEach(function (other) {
                    other.classList.remove('active');
                    var btn = other.querySelector('.faq-question');
                    if (btn) btn.setAttribute('aria-expanded', 'false');
                });

                // Toggle current item
                if (!isActive) {
                    item.classList.add('active');
                    question.setAttribute('aria-expanded', 'true');
                }
            });
        }
    });

    // ---- Active Navigation Highlighting ----
    var currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(function (link) {
        link.classList.remove('active');
        var href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });

});