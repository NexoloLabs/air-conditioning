export type AssetId='wall'|'multi'|'cassette'|'duct';
export type Intent='kit'|'buy'|'mount'|'service'|'advice';
export type Provenance='verified'|'illustrative'|'test_only';
export type Row={id:string;status:Provenance};
export type Kit=Row&{name:string;value:number;parts:string;question:string;art:AssetId};
export type Service=Row&{name:string;intent:Intent};
export type Case=Row&{name:string;description:string;room:string;art:'bedroom'|'office';rooms?:number};
export type Channel={id:'telegram'|'max'|'whatsapp';name:string;status:'demonstration';destination:null};
export type DisplayContact=Row&{name:string;value:string};
export type ChosenOffer=Row&{mode:'kit'|'service';equipment?:string;amount:number;unit:string};
export const copy={
 title:'Сплит-системы. Подбор и монтаж',
 description:'Продажа, подбор, установка и обслуживание кондиционеров для квартир, домов и коммерческих помещений. Подготовьте вопросы мастеру.',
 hero:'Сплит-системы. Подбор и монтаж.', subtitle:'Продажа и сервис для дома и бизнеса.',
 action:'Составить запрос', close:'Опишите комнату. Уточните стоимость.', caption:'Начните с того, что уже знаете.',
 demo:'Данные приведены для примера и не подтверждены компанией.',
 prices:'Демонстрационные суммы, не предложение компании.',
 work:'Иллюстрация, не выполненная работа.', review:'Вымышленный пример отзыва',
 safe:'Демо: текст можно скопировать. Сообщение не отправляется.',
};
export const communication:{channels:Channel[];phone:DisplayContact[];address:DisplayContact[];hours:DisplayContact[]}={
 channels:[{id:'telegram',name:'Telegram',status:'demonstration',destination:null},{id:'max',name:'MAX',status:'demonstration',destination:null},{id:'whatsapp',name:'WhatsApp',status:'demonstration',destination:null}],
 phone:[],address:[],hours:[]
};
export const menu=[['selection','Подбор'],['systems','Системы'],['services','Услуги'],['prices','Цены'],['contacts','Контакты']] as const;
export const captions={
 selection:['Куда не должен дуть кондиционер?','Укажите, где кровать или рабочее место. Так мастеру будет проще обсудить с вами место для блока.'],
 installation:['Что входит в установку?','Уточните стоимость соединения блоков, крепежа, отвода конденсата и доступа к фасаду.'],
 service:['Система уже есть?','Назовите модель, если знаете, и опишите, что изменилось в работе кондиционера.'],
 systems:'Какой тип рассмотреть?',services:'С чем помочь?',prices:'Почему цена блока и сумма с установкой отличаются?',steps:'Что обсудить с мастером?',examples:'От помещения к запросу',reviews:'Отзывы о подборе и монтаже',questions:'Что уточнить до заказа?',contacts:'Как связаться',
 draft:'Что нужно сделать?', message:'Как передать запрос?'
} as const;
export const fixtures={
 systems:[
 {id:'wall',art:'wall',name:'Настенная система',value:35000,parts:'Один настенный внутренний блок и наружный блок.',question:'Где находится зона сна или рабочее место?'},
 {id:'multi',art:'multi',name:'Мультисплит',value:87000,parts:'Два внутренних блока и один общий наружный блок.',question:'Сколько помещений и где можно разместить наружный блок?'},
 {id:'cassette',art:'cassette',name:'Кассетная система',value:76000,parts:'Кассетный внутренний блок, декоративная панель и наружный блок.',question:'Как устроен потолок и есть ли место для обслуживания над ним?'},
 {id:'duct',art:'duct',name:'Канальная система',value:95000,parts:'Канальный внутренний блок и наружный блок. Воздуховоды обсуждаются отдельно.',question:'Какие помещения нужно связать и предусмотрены ли воздуховоды?'}
 ] as Omit<Kit,'status'>[],
 services:[{id:'kit',intent:'kit',name:'Подобрать и установить'},{id:'buy',intent:'buy',name:'Купить без монтажа'},{id:'mount',intent:'mount',name:'Установить мою систему'},{id:'service',intent:'service',name:'Обслужить систему'}] as Omit<Service,'status'>[],
 quotes:[{id:'kit-one',mode:'kit',equipment:'wall',amount:17000,unit:'Монтаж одного комплекта'}] as Omit<ChosenOffer,'status'>[],
 tariffs:[{id:'visit-one',mode:'service',amount:4000,unit:'Сервис одной системы'}] as Omit<ChosenOffer,'status'>[],
 steps:[{id:'describe',name:'Помещение и задача',text:'Опишите комнаты и скажите, нужна ли новая система.'},{id:'place',name:'Место для блоков',text:'Обсудите направление воздуха и уточните, что входит в работу.'},{id:'terms',name:'Условия до визита',text:'Согласуйте итоговую цену, дату и условия гарантии.'}],
 examples:[
 {id:'bed',art:'bedroom',name:'Спальня у окна',description:'Кровать рядом с окном. Прошу подобрать место для блока так, чтобы воздух не дул на кровать.',room:'flat',rooms:1},
 {id:'office',art:'office',name:'Офис на две комнаты',description:'Нужно охлаждать два кабинета. Где можно разместить наружные блоки?',room:'business',rooms:2}] as Omit<Case,'status'>[],
 reviews:[{id:'choice',text:'Показала план спальни, и мы обсудили, куда будет направлен воздух.'},{id:'cost',text:'В смете я сразу увидел, что входит в установку, а что оплачивается отдельно.'}],
 questions:[
 {id:'supply',name:'Можно ли купить без монтажа?',text:'Выберите «Купить без монтажа» в запросе. Уточните у продавца состав комплекта и условия поставки.'},
 {id:'existing',name:'У меня уже есть техника. Что указать?',text:'Для установки или сервиса укажите модель, если знаете, и опишите задачу. Покупать новую систему в запросе не нужно.'},
 {id:'commercial',name:'Нужен кондиционер для офиса?',text:'Выберите коммерческое помещение и опишите комнаты. Отметьте, где обычно работают сотрудники.'},
 {id:'area',name:'Не знаю площадь. Можно без неё?',text:'Да. Оставьте поле пустым или отметьте «Не знаю». Точные параметры мастер уточнит отдельно.'},
 {id:'visit',name:'Когда возможен выезд и что с гарантией?',text:'Район выезда, дату и условия гарантии уточняет исполнитель. Черновик не бронирует время.'}]
};
export type Lists={ [K in keyof typeof fixtures]: (typeof fixtures[K][number] & Row)[]};
export const capacity={systems:4,services:4,quotes:1,tariffs:1,steps:3,examples:2,reviews:2,questions:5};
export function collection<K extends keyof Lists>(key:K, verified:Lists[K]=[] as unknown as Lists[K]):Lists[K]{
 const want=Math.max(0,capacity[key]-verified.length);
 const ideas=fixtures[key].filter(f=>!verified.some(v=>v.id===f.id)).slice(0,want).map(f=>({...f,status:'illustrative'}));
 return [...verified,...ideas] as unknown as Lists[K];
}
export const lists:Lists={systems:collection('systems'),services:collection('services'),quotes:collection('quotes'),tariffs:collection('tariffs'),steps:collection('steps'),examples:collection('examples'),reviews:collection('reviews'),questions:collection('questions')};
export const objects=[['flat','Квартира'],['house','Частный дом'],['business','Коммерческое помещение']] as const;
export const furniture=[['bed','Кровать'],['desk','Стол'],['sofa','Диван']] as const;
export type Piece=typeof furniture[number][0];
export const zones=['слева у окна','у окна по центру','справа у окна','слева по центру','в центре комнаты','справа по центру','слева напротив окна','по центру напротив окна','справа напротив окна'];
export function rub(value:number){return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';}
export const ink={hero:'headline',end:'close',studies:['01','02','03']};


export type PlaceMap=Partial<Record<Piece,number>>;
export type Inquiry={
 service:string;kit:string;offer:string;base:string;object:string;
 count:string;area:string;unknownCount:boolean;unknownArea:boolean;
 model:string;notes:string;places:PlaceMap;
};
export const initial:Inquiry={service:'',kit:'',offer:'',base:'',object:'',count:'',area:'',unknownCount:false,unknownArea:false,model:'',notes:'',places:{}};
export type Trigger=
 | {kind:'draft'|'advice'|'service'}
 | {kind:'system'|'example'|'task'|'quote'|'tariff';id:string}
 | {kind:'channels';id?:Channel['id']};
export function getIntent(form:Inquiry):Intent {
 return lists.services.find(s=>s.id===form.service)?.intent||'advice';
}
export function purchased(form:Inquiry){return ['kit','buy'].includes(getIntent(form))}
export function owner(form:Inquiry){return ['mount','service'].includes(getIntent(form))}
export function chooseService(form:Inquiry,id:string):Inquiry{
 const next={...form,service:id};
 if(!purchased(next))next.kit='';
 if(getIntent(form)!==getIntent(next))next.offer='';
 if(owner(next))next.base='';
 return next;
}
export function priceFor(entry:ChosenOffer){
 return lists.systems.find(s=>s.id===entry.equipment);
}
export function serviceFor(intent:Intent){
 return lists.services.find(s=>s.intent===intent)?.id||'';
}
export function addKit(form:Inquiry,id:string){
 const next=chooseService(form,serviceFor(getIntent(form)==='buy'?'buy':'kit'));
 return {...next,kit:id,offer:''};
}
export function prepare(form:Inquiry,action:Trigger):Inquiry{
 switch(action.kind){
 case 'advice':return chooseService(form,'');
 case 'service':return chooseService(form,serviceFor('service'));
 case 'task':return chooseService(form,action.id);
 case 'example':{
  const c=lists.examples.find(c=>c.id===action.id);
  if(!c)return form;
  return {...chooseService(form,serviceFor('kit')),base:c.id,object:c.room,count:String(c.rooms||''),unknownCount:false,offer:''};
 }
 case 'quote':
 case 'tariff':{
  const row=lists[action.kind==='quote'?'quotes':'tariffs'].find(t=>t.id===action.id);
  if(!row)return form;
  return {...chooseService(form,serviceFor(row.mode)),kit:priceFor(row)?.id||'',offer:row.id};
 }
 default:return form;
 }
}
export function wishes(places:PlaceMap){
 const lines=furniture.filter(([id])=>places[id]!==undefined).map(([id,name])=>name+' '+zones[places[id]!]+'.');
 return lines.length?[...lines,'Прошу учесть это при выборе места блока.'].join(' '):'';
}
export function changePlace(places:PlaceMap,id:Piece,position:number){
 const result={...places};
 if(position<0||position>=zones.length)delete result[id];else result[id]=position;
 return result;
}
export function issues(form:Inquiry){
 const errors:{area?:string;count?:string}={};
 if(owner(form))return errors;
 const count=form.count.trim(), area=form.area.trim().replace(',','.');
 if(count&&!form.unknownCount&&(!/^\d+$/.test(count)||!Number.isSafeInteger(Number(count))||Number(count)<1))
  errors.count='Укажите целое число комнат от 1 или отметьте «Не знаю».';
 if(area&&!form.unknownArea&&(!/^\d+(?:\.\d+)?$/.test(area)||!Number.isFinite(Number(area))||Number(area)<=0))
  errors.area='Укажите площадь больше нуля. Например, 18,5.';
 return errors;
}
export function current(form:Inquiry){
 const task=lists.services.find(s=>s.id===form.service),kit=lists.systems.find(k=>k.id===form.kit);
 const offer=[...lists.quotes,...lists.tariffs].find(o=>o.id===form.offer&&o.mode===getIntent(form));
 const base=lists.examples.find(c=>c.id===form.base);
 return {task,kit,offer,base};
}
export function compose(form:Inquiry){
 const {task,kit,offer,base}=current(form),obj=objects.find(([id])=>id===form.object)?.[1];
 const lines=['Здравствуйте! '+(task?'Моя задача: '+task.name.toLocaleLowerCase('ru')+'.':'Нужен совет по кондиционеру.')];
 if(obj)lines.push('Объект: '+obj.toLocaleLowerCase('ru')+'.');
 if(!owner(form)){
  if(form.count.trim()&&!form.unknownCount)lines.push('Комнат: '+Number(form.count)+'.');
  if(form.area.trim()&&!form.unknownArea)lines.push('Площадь: '+form.area.trim().replace('.',',')+' м².');
  if(base)lines.push(base.description);
 }else if(form.model.trim())lines.push('Моя система: '+form.model.trim()+'.');
 if(kit)lines.push((kit.status==='verified'?'Комплект: ':'Пример комплекта: ')+kit.name+' ('+rub(kit.value)+', без установки).');
 if(offer)lines.push((offer.status==='verified'?'':'Пример: ')+offer.unit+' — '+rub(offer.amount)+'.'+(kit?' Итого за комплект и монтаж: '+rub(kit.value+offer.amount)+'.':''));
 if((kit&&kit.status!=='verified')||(offer&&offer.status!=='verified'))lines.push('Суммы приведены для примера. Прошу уточнить актуальную стоимость и состав.');
 if(getIntent(form)!=='service'&&wishes(form.places))lines.push(wishes(form.places));
 if(form.notes.trim())lines.push(form.notes.trim());
 if(!offer&&!kit)lines.push(getIntent(form)==='service'?'Что войдёт в обслуживание и сколько оно стоит?':'Какие данные понадобятся для уточнения стоимости?');
 return lines.join('\n');
}

