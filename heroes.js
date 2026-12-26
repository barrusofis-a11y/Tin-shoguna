// Герої «Хромованого кулака». Імена, портрети, зброя й прийоми взяті з файтингу автора;
// характеристики, колоди та помічники — пропозиція для настільного формату.
const BASE = (() => {
  const c = (name, type, value, boost, count, who, ...fx) => ({ name, type, value, boost, count, who, fx: fx.map(([when, cond, op, n = 1]) => ({ when, cond, op, n })) });
  const A = 'attack', D = 'defense', B = 'both', S = 'scheme', now = 'now', dur = 'during', aft = 'after', any = 'any', hero = 'hero', side = 'side', yes = 'always', solo = { count: 0 };
  const h = (id, name, title, color, hp, move, ranged, ability, side, deck) => ({ id, name, title, color, hp, move, ranged, ability, side, deck, img: `a/${id}.webp`, icon: 'fist' });
  return [
    h('toni', 'Тоні Вос', 'Прийшов спалити чіп. Електрогітара й кіберлапа', '#ff4dd8', 15, 2, true, 'amp', { name: 'Колонка', count: 1, hp: 4, ranged: true, icon: 'amp' }, [
      c('Звукова хвиля', A, 4, 2, 4, any, [aft, 'far', 'push', 2]), c('Кіберлапа', A, 5, 1, 3, hero, [aft, 'win', 'damage', 1]), c('Гітарою навідліг', B, 3, 2, 4, hero, [dur, 'near', 'power', 1]),
      c('Риф', B, 3, 2, 4, any, [aft, yes, 'draw']), c('Рожеве хутро', D, 4, 2, 4, any), c('Фідбек', D, 3, 2, 3, any, [now, yes, 'cancel']),
      c('Соло на краю даху', S, 0, 2, 3, hero, [aft, yes, 'storm', 1], [aft, yes, 'draw']), c('Вихід на біс', S, 0, 1, 2, hero, [aft, yes, 'heal', 2], [aft, yes, 'action']), c('Нова колонка', S, 0, 3, 3, any, [aft, yes, 'revive'], [aft, yes, 'move', 1]),
    ]),
    h('kai', 'Кайсяку', 'Забирає зброю, щоб сховати її глибше, ніж ховають мертвих', '#ff3b3b', 13, 3, false, 'regen', solo, [
      c('Ривок катаною', A, 4, 3, 4, any, [aft, 'win', 'move', 2]), c('Тиша', A, 6, 1, 2, any, [aft, yes, 'heal', 1]), c('П’ять розрізів', A, 3, 2, 3, any, [aft, 'win', 'damage', 1]),
      c('Сюрікен', S, 0, 2, 3, any, [aft, yes, 'damage', 1], [aft, yes, 'draw']), c('Чесний клинок', B, 4, 2, 5, any), c('Рукав кімоно', D, 3, 2, 4, any, [aft, yes, 'move', 1]),
      c('Зустрічний розріз', D, 4, 1, 4, any, [aft, 'win', 'damage', 1]), c('Ковток чаю', S, 0, 1, 2, any, [aft, yes, 'heal', 3]), c('Полум’я в окулярах', B, 3, 2, 3, any, [dur, 'low', 'power', 2]),
    ]),
    h('rena', 'Рена', 'Корпорація ховає правду від міста. Вона виллє її в мережу', '#ff3b4b', 12, 2, true, 'third', solo, [
      c('Розумна куля', A, 3, 2, 5, any, [dur, 'far', 'power', 1]), c('Корпоративний вирок', A, 5, 2, 3, any, [dur, 'near', 'power', 1], [aft, 'win', 'discard', 1]), c('Удар руків’ям', B, 3, 2, 4, any, [aft, 'win', 'push', 2]),
      c('Перекат', D, 3, 3, 5, any, [aft, yes, 'move', 2]), c('Непробивне хутро', D, 4, 1, 3, any), c('Докази', S, 0, 1, 3, any, [aft, yes, 'draw', 2]),
      c('Злив у мережу', S, 0, 2, 2, any, [aft, yes, 'discard', 2]), c('Холодний погляд', B, 3, 2, 3, any, [aft, yes, 'draw']), c('Перезарядка', S, 0, 3, 2, any, [aft, yes, 'recover', 2]),
    ]),
    h('marcus', 'Маркус', 'Найманець. За чіп заплатять пів міста', '#ff7a2b', 17, 2, true, 'watch', { name: 'Дрон', count: 1, hp: 3, ranged: true, icon: 'drone' }, [
      c('Черга з гвинтівки', A, 5, 1, 4, hero), c('Рикошет', A, 4, 2, 3, hero, [aft, yes, 'storm', 1]), c('Постріл дрона', A, 4, 2, 3, side, [aft, yes, 'draw']),
      c('Вогонь на придушення', B, 3, 2, 5, any, [dur, 'far', 'weaken', 1]), c('Бронежилет', D, 5, 1, 4, any), c('За укриття', D, 3, 3, 4, any, [aft, yes, 'move', 2]),
      c('Аванс', S, 0, 1, 2, any, [aft, yes, 'draw', 2]), c('Ціна зросла', S, 0, 2, 2, hero, [aft, yes, 'damage', 2]), c('Новий дрон', S, 0, 3, 3, any, [aft, yes, 'revive'], [aft, yes, 'move', 1]),
    ]),
    h('mandr', 'Мандрівник К.', 'Лампадка на ланцюгу світить лише йому', '#ff9a2e', 12, 2, false, 'spark', { name: 'Вогник', count: 1, hp: 3, ranged: true, icon: 'flame' }, [
      c('Ланцюговий розмах', A, 3, 2, 4, hero, [aft, yes, 'storm', 1]), c('Лампадка в обличчя', A, 5, 1, 3, hero), c('Опік', A, 3, 2, 3, side, [aft, 'win', 'damage', 1]),
      c('Меч за спиною', B, 4, 1, 4, any), c('Дим і попіл', D, 3, 2, 4, any, [aft, yes, 'blink']), c('Крізь фільтр', D, 3, 2, 4, any, [aft, yes, 'draw']),
      c('Вогняне коло', S, 0, 2, 2, hero, [aft, yes, 'storm', 1], [aft, yes, 'draw']), c('Дорога кличе', S, 0, 3, 3, any, [aft, yes, 'move', 3], [aft, yes, 'draw']), c('Підлити оливи', S, 0, 2, 3, any, [aft, yes, 'revive'], [aft, yes, 'heal', 1]),
    ]),
    h('cent', 'Центуріон', 'Наказ є наказ. Хто його віддав, він не знає', '#e0182e', 15, 2, false, 'pack', { name: 'Легіонер', count: 2, hp: 3, ranged: false, icon: 'helm' }, [
      c('Таран плечем', A, 4, 3, 4, hero, [aft, 'win', 'push', 2]), c('Гармата впритул', A, 5, 1, 3, hero, [dur, 'near', 'power', 1]), c('Легіон!', A, 3, 2, 4, any, [dur, 'ally', 'power', 1]),
      c('Крок строєм', B, 3, 2, 5, any), c('Стіна щитів', D, 3, 1, 4, any, [dur, 'ally', 'power', 1]), c('Важка броня', D, 4, 1, 3, any),
      c('Наказ по зв’язку', S, 0, 2, 3, any, [aft, yes, 'move', 2], [aft, yes, 'draw']), c('Підкріплення', S, 0, 2, 2, any, [aft, yes, 'revive'], [aft, yes, 'action']), c('Червоний гребінь', B, 2, 3, 2, any, [aft, yes, 'draw']),
    ]),
    h('tsum', 'Цумгор', 'Минулого разу відступив. Цього разу — ні', '#5ef2ff', 13, 2, true, 'phase', { name: 'Уламок даних', count: 1, hp: 3, ranged: true, icon: 'shard' }, [
      c('Уламки коду', A, 3, 2, 4, any, [aft, yes, 'draw']), c('Удар зі спини', A, 5, 2, 3, hero, [aft, yes, 'blink']), c('Туманний тиск', A, 4, 1, 3, hero, [aft, 'win', 'discard', 1]),
      c('Промінь', B, 3, 2, 4, any, [dur, 'far', 'power', 1]), c('Телепорт', D, 2, 3, 4, hero, [now, yes, 'weaken', 1], [aft, yes, 'blink']), c('Дзеркало даних', D, 3, 1, 4, any, [now, yes, 'cancel']),
      c('Дощ символів', S, 0, 2, 2, hero, [aft, yes, 'storm', 1], [aft, yes, 'draw']), c('Клітка', S, 0, 2, 3, hero, [aft, yes, 'push', 3], [aft, yes, 'discard', 1]), c('Зібрати уламок', S, 0, 3, 3, any, [aft, yes, 'revive'], [aft, yes, 'recover']),
    ]),
    h('kiri', 'Кіріата', 'Усім платить однаково: обіцянками', '#c3124f', 17, 3, false, 'fly', { name: 'Центуріон-охоронець', count: 1, hp: 5, ranged: false, img: 'a/cent.webp' }, [
      c('Крило ночі', A, 5, 2, 3, hero, [aft, yes, 'move', 2]), c('Кіберлапа', A, 5, 2, 4, hero, [aft, 'win', 'push', 3]), c('Кулак охоронця', A, 4, 1, 3, side, [aft, 'win', 'draw']),
      c('Перо-лезо', B, 3, 2, 5, any), c('Закритись крилом', D, 4, 1, 4, hero), c('Хто-небудь!', D, 3, 2, 3, any, [dur, 'ally', 'power', 2]),
      c('Злет', S, 0, 3, 3, hero, [aft, yes, 'blink'], [aft, yes, 'draw']), c('Обіцянка', S, 0, 2, 2, any, [aft, yes, 'draw', 2]), c('Центуріоне!', S, 0, 2, 3, any, [aft, yes, 'revive'], [aft, yes, 'move', 1]),
    ]),
    h('lys', 'Лисий', 'На чіп йому пофіг. Йому за бійку заплатили', '#c8f020', 13, 2, false, 'grit', solo, [
      c('Удар головою', A, 5, 1, 4, any, [aft, 'win', 'discard', 1]), c('Черга впритул', A, 4, 2, 4, any), c('Лисячий укус', A, 6, 1, 2, any),
      c('Прикладом', B, 3, 2, 5, any), c('Зуби на місці', D, 3, 1, 4, any, [dur, 'low', 'power', 2]), c('Розігнатись', S, 0, 4, 3, any, [aft, yes, 'move', 4], [aft, yes, 'action']),
      c('Золотий ланцюг', B, 3, 2, 3, any, [aft, yes, 'draw']), c('Гранату бачили?', S, 0, 2, 3, any, [aft, yes, 'storm', 2]), c('Ще поб’ємось', S, 0, 1, 2, any, [aft, yes, 'heal', 2], [aft, yes, 'draw']),
    ]),
    h('sam', 'Самум', 'Пустеля пам’ятає все. Запам’ятає й тебе', '#f0a838', 16, 2, false, 'sand', { name: 'Піщаний вихор', count: 1, hp: 4, ranged: false, icon: 'sand' }, [
      c('Керамічний кинджал', A, 5, 2, 4, hero, [aft, 'win', 'draw']), c('Піщана безодня', A, 5, 1, 3, hero, [aft, yes, 'blink']), c('Вихор', A, 4, 3, 3, side, [aft, yes, 'push', 2]),
      c('Важкий молот', B, 4, 1, 4, any), c('Пірнути в пісок', D, 3, 3, 4, hero, [aft, yes, 'blink'], [aft, yes, 'draw']), c('Пісок в очі', D, 2, 2, 4, any, [dur, yes, 'weaken', 2]),
      c('Буря', S, 0, 2, 3, hero, [aft, yes, 'storm', 1], [aft, yes, 'move', 1]), c('Вітер змінився', S, 0, 3, 2, any, [aft, yes, 'push', 3], [aft, yes, 'action']), c('Новий вихор', S, 0, 2, 3, any, [aft, yes, 'revive'], [aft, yes, 'draw']),
    ]),
    h('scal', 'Скальпель', 'Шість лінз. Шість слабких місць', '#ff2a3a', 17, 3, false, 'aim', solo, [
      c('Лезо-коса', A, 4, 2, 5, any), c('Перегрів', A, 5, 2, 3, any, [aft, 'win', 'push', 1]), c('Шість очей', A, 4, 1, 2, any, [now, yes, 'cancel'], [dur, 'low', 'power', 3]),
      c('Хірургічний випад', B, 4, 2, 5, any, [aft, 'win', 'draw']), c('Хромована рука', D, 4, 1, 4, any), c('Відхилитись', D, 3, 3, 4, any, [aft, yes, 'move', 2]),
      c('Діагноз', S, 0, 1, 2, any, [aft, yes, 'draw', 2]), c('Лазер оптики', S, 0, 2, 3, any, [aft, yes, 'damage', 2]), c('Уповільнений час', S, 0, 3, 2, any, [aft, yes, 'move', 2], [aft, yes, 'action']),
    ]),
    h('vex', 'Векс', 'Пише код ногами', '#38e8ff', 16, 3, false, 'slip', { name: 'Голокопія', count: 2, hp: 1, ranged: false, img: 'a/vex.webp' }, [
      c('Дзеркальний протокол', A, 4, 2, 3, any, [dur, 'ally', 'power', 2]), c('Удар із розвороту', A, 4, 3, 4, any), c('Пінг', A, 4, 2, 3, hero, [aft, yes, 'draw']),
      c('Підкат', B, 3, 3, 4, any, [aft, 'win', 'push', 1]), c('Брандмауер', D, 4, 1, 4, any, [aft, 'win', 'push', 2]), c('Глітч-ривок', D, 2, 3, 4, hero, [aft, yes, 'blink']),
      c('Голо-відлуння', S, 0, 2, 4, any, [aft, yes, 'revive'], [aft, yes, 'draw']), c('Глітч-шторм', S, 0, 2, 2, hero, [aft, yes, 'storm', 1], [aft, yes, 'action']), c('Експлойт', S, 0, 1, 2, any, [aft, yes, 'discard', 2]),
    ]),
    h('erest', 'Ерестер', 'Орден загинув, а клятва лишилась', '#4ff3ff', 13, 2, false, 'armor', { name: 'Голощит', count: 1, hp: 3, ranged: false, icon: 'shield' }, [
      c('Плазмовий меч', A, 4, 2, 4, hero), c('Зоряний вихор', A, 5, 1, 3, hero, [aft, yes, 'storm', 1]), c('Удар щитом', A, 3, 2, 3, any, [aft, 'win', 'push', 2]),
      c('Стійка Ордену', B, 3, 2, 5, any), c('Голощит', D, 3, 1, 4, any, [dur, 'ally', 'power', 1]), c('Клятва', D, 3, 2, 3, any, [aft, yes, 'heal', 1]),
      c('Зоряний диск', S, 0, 2, 3, hero, [aft, yes, 'damage', 1]), c('Ривок', S, 0, 3, 3, hero, [aft, yes, 'move', 3], [aft, yes, 'draw']), c('Підняти щит', S, 0, 2, 2, any, [aft, yes, 'revive'], [aft, yes, 'heal', 1]),
    ]),
  ];
})();
if (typeof module !== 'undefined') module.exports = BASE;
