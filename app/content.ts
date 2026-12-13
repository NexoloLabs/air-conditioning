/** All public wording and selectable business categories live here.
 * No contact destination is configured: this template only prepares a local draft.
 */
export type Place = {
  id: string;
  name: string;
  detail: string;
  image?: string;
  aspect?: number;
};

export const places: Place[] = [
  { id: 'flat', name: 'Квартира', detail: 'Спальня, гостиная', image: 'flat', aspect: .89 },
  { id: 'house', name: 'Частный дом', detail: 'Один или несколько этажей', image: 'house', aspect: .97 },
  { id: 'office', name: 'Офис', detail: 'Кабинет, переговорная', image: 'office', aspect: 1.86 },
  { id: 'shop', name: 'Магазин', detail: 'Торговый зал', image: 'shop', aspect: .88 }
];

export const settings = { contact: null, artwork: 'Иллюстрации показывают принцип работы, а не конкретные модели техники.' };
export const jobs = [
  { id: 'select', label: 'Подбор и покупка', request: 'Помогите подобрать кондиционер и уточните стоимость оборудования и монтажа.' },
  { id: 'install', label: 'Установка', request: 'Кондиционер уже есть. Подскажите, что войдёт в стоимость установки.' },
  { id: 'service', label: 'Обслуживание', request: 'Хочу уточнить, какое обслуживание нужно моему кондиционеру и сколько это стоит.' }
] as const;
export type Job = (typeof jobs)[number]['id'];
export const copy = {
  title: 'Подбор кондиционера. Монтаж и сервис.',
  description: 'Подбор, покупка и установка сплит-систем для квартиры, дома, офиса или магазина. Подготовьте вопросы о монтаже и обслуживании для мастера.',
  nav: [
    { id: 'selection', label: 'Подбор' }, { id: 'installation', label: 'Монтаж' },
    { id: 'service', label: 'Сервис' }, { id: 'places', label: 'Помещения' },
    { id: 'estimate', label: 'Смета' }
  ],
  opening: ['Подбор', 'кондиционера.', 'Монтаж', 'и сервис.'],
  choose: 'Подобрать систему',
  note: 'Открыть черновик запроса',
  studies: [
    { id: 'selection', heading: ['Куда направить', 'поток воздуха?'], text: 'Одной площади мало. Укажите, где стоят кровать и стол, чтобы поток не дул прямо на вас.', label: 'Описать комнату', job: 'select' },
    { id: 'installation', heading: ['Что входит', 'в монтаж?'], text: 'Между блоками пройдёт трасса. Её длина, отделка стен и отвод воды влияют на стоимость работ.', label: 'Уточнить монтаж', job: 'install' },
    { id: 'service', heading: ['Когда нужен', 'сервис?'], text: 'Если кондиционер стал слабее охлаждать или появился запах, укажите модель и опишите, что изменилось.', label: 'Описать проблему', job: 'service' },
  ] as const,
  alt: {
    split: 'Сплит-система: настенный блок с открытой заслонкой и наружный блок с вентилятором',
    macro: 'Направляющие потока воздуха крупным планом',
    wall: 'Условная схема: два блока соединены трассой через стену',
    kit: 'Съёмный сетчатый фильтр и пульт кондиционера',
  },
  placesHeading: 'Выберите помещение',
  end: ['Что учесть', 'в смете?'],
  endText: 'Соберите вопросы для мастера.',
  request: 'Составить запрос',
  top: 'Наверх',
  info: 'Об иллюстрациях',
  form: {
    title: 'Запрос мастеру', help: 'Соберите текст и скопируйте его. Ничего не отправляется.',
    task: 'Задача', place: 'Помещение', other: 'Другое', unknown: 'Пока не знаю',
    area: 'Площадь, м²', example: 'Например, 18', issue: 'Укажите площадь больше нуля. Например, 18 или 20,5.',
    details: 'Детали', detailsHint: 'Количество комнат, окна, предпочтения', unitHint: 'Модель кондиционера и что нужно сделать',
    serviceHint: 'Модель, признаки проблемы и когда они появились', close: 'Закрыть',
    compose: 'Подготовить текст', summary: 'Текст можно изменить', back: 'К параметрам', copy: 'Скопировать',
    copied: 'Скопировано. Отправьте текст мастеру самостоятельно.', manual: 'Текст выделен. Скопируйте его вручную.',
    blank: 'Напишите запрос или вернитесь к параметрам.', restore: 'Вернуть мою редакцию',
    notSent: 'Запрос никуда не отправлен.', heading: 'Здравствуйте!', dimensions: 'Площадь', units: 'м²',
    hint: 'Укажите по возможности площадь и особенности помещения. Стоимость и модель нужно уточнить у специалиста.',
    noScript: 'Без JavaScript можно скопировать основу запроса и дополнить её вручную.',
    noScriptText: 'Здравствуйте! Помогите подобрать кондиционер. Помещение: ____. Площадь: ____ м². Что входит в стоимость оборудования и монтажа?'
  }
};
export type Inquiry = { task: Job; place: string; area: string; details: string };
export function validArea(value: string) {
  const clean = value.trim().replace(',', '.');
  return !clean || (/^\d+(?:\.\d+)?$/.test(clean) && Number.isFinite(Number(clean)) && Number(clean) > 0);
}
export function buildInquiry(data: Inquiry, locations: Place[] = places) {
  const task = jobs.find((x) => x.id === data.task);
  const title = data.place === 'other' ? copy.form.other : locations.find((x) => x.id === data.place)?.name;
  return [
    copy.form.heading + ' ' + (task?.request ?? ''),
    title && copy.form.place + ': ' + title + '.',
    data.area.trim() && copy.form.dimensions + ': ' + data.area.trim().replace('.', ',') + ' ' + copy.form.units + '.',
    data.details.trim()
  ].filter(Boolean).join('\n');
}
