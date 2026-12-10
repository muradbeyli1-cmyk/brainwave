export type RegionId =
  | 'prefrontal'
  | 'motor'
  | 'parietal'
  | 'temporal'
  | 'occipital'
  | 'cerebellum'
  | 'brainstem'
  | 'amygdala'
  | 'hippocampus'
  | 'basal'
  | 'acc';

export interface Region {
  id: RegionId;
  name: string;
  short: string;
  function: string;
  deep?: boolean;
}

export const REGIONS: Record<RegionId, Region> = {
  prefrontal: {
    id: 'prefrontal',
    name: 'Prefrontal korteks',
    short: 'Prefrontal',
    function: 'Planlama, qərarvermə, impuls və emosiya nəzarəti, işçi yaddaş',
  },
  motor: {
    id: 'motor',
    name: 'Motor / premotor korteks',
    short: 'Motor',
    function: 'Hərəkətin planlanması və icrası, psixomotor sürət, daxili gərginliyin bədənə yayılması',
  },
  parietal: {
    id: 'parietal',
    name: 'Parietal pay',
    short: 'Parietal',
    function: 'Diqqət, bədən sxemi, hissi məlumatların inteqrasiyası, məkan qavrayışı',
  },
  temporal: {
    id: 'temporal',
    name: 'Temporal pay',
    short: 'Temporal',
    function: 'Eşitmə, dil, sosial siqnalların anlaşılması, yaddaşın emosional mənası',
  },
  occipital: {
    id: 'occipital',
    name: 'Oksipital pay',
    short: 'Oksipital',
    function: 'Görmə qavrayışı, vizual təsəvvür və obrazlar',
  },
  cerebellum: {
    id: 'cerebellum',
    name: 'Beyincik',
    short: 'Beyincik',
    function: 'Koordinasiya, vaxt hissi, emosiya və koqnitiv proseslərin tənzimi',
  },
  brainstem: {
    id: 'brainstem',
    name: 'Beyin gövdəsi',
    short: 'Gövdə',
    function: 'Oyanıqlıq, yuxu-oyaqlıq tsikli, nəfəs, ürək ritmi və stress reaksiyasının fiziki tərəfi',
  },
  amygdala: {
    id: 'amygdala',
    name: 'Amigdala',
    short: 'Amigdala',
    function: 'Qorxu, təhlükə və emosional həyəcanın qiymətləndirilməsi',
    deep: true,
  },
  hippocampus: {
    id: 'hippocampus',
    name: 'Hipokamp',
    short: 'Hipokamp',
    function: 'Yeni xatirələrin formalaşması, kontekst, stresə həssaslıq',
    deep: true,
  },
  basal: {
    id: 'basal',
    name: 'Bazal qanqlionlar',
    short: 'Bazal qanq.',
    function: 'Motivasiya, mükafat, vərdişlər, impulsivlik və təkrarlanan davranışlar',
    deep: true,
  },
  acc: {
    id: 'acc',
    name: 'Ön cingulat korteks (ACC)',
    short: 'Cingulat (ACC)',
    function: 'Səhv aşkarlama, emosional konflikt, ağrı və narahatlığın izlənməsi, diqqətin yönəldilməsi',
    deep: true,
  },
};

export const REGION_ORDER: RegionId[] = [
  'prefrontal',
  'motor',
  'parietal',
  'temporal',
  'occipital',
  'cerebellum',
  'brainstem',
  'amygdala',
  'hippocampus',
  'basal',
  'acc',
];

export interface Question {
  text: string;
  regions: RegionId[];
  critical?: boolean;
}

export type EegProfile = 'hyper' | 'slow' | 'neutral';

export interface Problem {
  id: string;
  name: string;
  icon: string;
  category: string;
  desc: string;
  profile: EegProfile;
  help: string;
  questions: Question[];
}

const q = (text: string, regions: RegionId[], critical = false): Question => ({ text, regions, critical });

export const ANSWERS = [
  { v: 0, label: 'Heç vaxt' },
  { v: 1, label: 'Nadir hallarda' },
  { v: 2, label: 'Bəzən' },
  { v: 3, label: 'Tez-tez' },
  { v: 4, label: 'Demək olar hər gün' },
];

export const PROBLEMS: Problem[] = [
  {
    id: 'depression',
    name: 'Depressiya',
    icon: '🌧️',
    category: 'Əhval pozuntuları',
    desc: 'Uzunmüddətli kədər, maraq və enerji itkisi',
    profile: 'slow',
    help: 'Klinik psixoloq və ya psixiatr; koqnitiv-davranış terapiyası (KDT) və lazım olarsa tibbi müalicə effektivdir.',
    questions: [
      q('Əhvalım çökükdür, boşluq, kədər və ya ümidsizlik hiss edirəm.', ['prefrontal', 'acc']),
      q('Əvvəllər zövq verən işlərdən artıq zövq almıram, maraq itirmişəm.', ['basal', 'prefrontal']),
      q('Yuxum pozulub (az və ya çox yatıram) və ya enerjim çox azdır.', ['brainstem', 'cerebellum']),
      q('Konsentrasiya etmək, qərar vermək və ya düşünmək mənim üçün çətindir.', ['prefrontal', 'parietal']),
      q('Özümə zərər vermək və ya yaşamaq istəməmək barədə fikirlər keçir.', ['amygdala', 'prefrontal', 'hippocampus'], true),
    ],
  },
  {
    id: 'anxiety',
    name: 'Ümumi narahatlıq (GAD)',
    icon: '🌀',
    category: 'Narahatlıq pozuntuları',
    desc: 'Davamlı həyəcan, gərginlik və nəzarətsiz düşüncələr',
    profile: 'hyper',
    help: 'Klinik psixoloq; KDT, nəfəs və relaksasiya təlimləri. Simptomlar ağırdırsa psixiatr məsləhəti.',
    questions: [
      q('Gələcək və ya gündəlik məsələlərlə bağlı nəzarətsiz narahatlıq edirəm.', ['prefrontal', 'acc']),
      q('Bədənimdə gərginlik, əzələ sıxılması və ya titrəmə hiss edirəm.', ['brainstem', 'motor']),
      q('Real təhlükə olmasa da ürək döyüntüsü, tərləmə və ya həyəcan yaşayıram.', ['amygdala', 'brainstem']),
      q('Narahatlığa görə yatmaqda çətinlik çəkir və ya tez əsəbiləşirəm.', ['brainstem', 'hippocampus']),
      q('Narahatlıq düşüncələrini dayandırmaq və ya sakitləşmək mənim üçün çətindir.', ['prefrontal', 'acc', 'amygdala']),
    ],
  },
  {
    id: 'panic',
    name: 'Panik atakları',
    icon: '⚡',
    category: 'Narahatlıq pozuntuları',
    desc: 'Qəfil güclü qorxu və fiziki simptom hücumları',
    profile: 'hyper',
    help: 'Klinik psixoloq; panik pozuntusu üçün KDT və interoseptiv məruz qalma. Əvvəlcə ürək-qan damar yoxlaması məsləhətdir.',
    questions: [
      q('Heç bir səbəb olmadan qəfil güclü qorxu və ya dəhşət hücumları yaşayıram.', ['amygdala', 'brainstem']),
      q('Hücum zamanı nəfəs darlığı, sinə sıxıntısı və ya başgicəllənmə olur.', ['brainstem', 'parietal']),
      q('Növbəti hücumun olacağından davamlı qorxuram.', ['amygdala', 'prefrontal']),
      q('Hücum qorxusuna görə bəzi yerlərdən və ya vəziyyətlərdən qaçıram.', ['prefrontal', 'hippocampus']),
      q('Hücum zamanı nəzarəti itirəcəyimdən, dəli olacağımdan və ya öləcəyimdən qorxuram.', ['amygdala', 'acc']),
    ],
  },
  {
    id: 'social',
    name: 'Sosial qorxu',
    icon: '🫥',
    category: 'Narahatlıq pozuntuları',
    desc: 'İnsanlar arasında qiymətləndirilmək qorxusu',
    profile: 'hyper',
    help: 'Klinik psixoloq; qrup və fərdi KDT, tədricən sosial məruz qalma məşqləri.',
    questions: [
      q('İnsanların məni mühakimə etməsi və ya gülünc görməsi məni qorxudur.', ['amygdala', 'prefrontal']),
      q('İctimai yerdə qızarma, titrəmə və ya səsimin əsməsi məni narahat edir.', ['brainstem', 'amygdala']),
      q('Çıxış etmək, tanış olmaq və ya sual vermək lazım olan vəziyyətlərdən qaçıram.', ['prefrontal', 'basal']),
      q('Söhbətdən sonra nə dediyimi dəfələrlə zehnimdə təhlil edirəm.', ['acc', 'prefrontal']),
      q('İnsanların yanında sözləri tapmaqda çətinlik çəkir, ağlım boşalır.', ['temporal', 'prefrontal']),
    ],
  },
  {
    id: 'phobia',
    name: 'Spesifik fobiyalar',
    icon: '🕷️',
    category: 'Narahatlıq pozuntuları',
    desc: 'Müəyyən obyekt və ya vəziyyətə qarşı həddindən artıq qorxu',
    profile: 'hyper',
    help: 'Klinik psixoloq; tədricən məruz qalma terapiyası fobiyalarda çox yüksək effekt göstərir.',
    questions: [
      q('Müəyyən obyekt və ya vəziyyətdən (hündürlük, heyvan, qapalı məkan, uçuş və s.) güclü qorxuram.', ['amygdala', 'occipital']),
      q('Bu obyektlə qarşılaşanda dərhal fiziki reaksiya (döyüntü, tərləmə, əsmə) yaşayıram.', ['brainstem', 'amygdala']),
      q('Qorxumun real təhlükədən qat-qat böyük olduğunu bilirəm, amma dayandıra bilmirəm.', ['prefrontal', 'acc']),
      q('Qorxu obyektindən qaçmaq üçün gündəlik həyatımı dəyişirəm.', ['prefrontal', 'basal']),
      q('Qorxu obyektinin şəklini görmək və ya təsəvvür etmək belə məni narahat edir.', ['occipital', 'hippocampus']),
    ],
  },
  {
    id: 'ptsd',
    name: 'Travma sonrası stress (TSSP)',
    icon: '🧩',
    category: 'Travma',
    desc: 'Travmatik hadisədən sonra davam edən simptomlar',
    profile: 'hyper',
    help: 'Travma ilə işləyən klinik psixoloq; travmaya yönəlmiş KDT və ya EMDR terapiyası.',
    questions: [
      q('Travmatik hadisə barədə qəfil xatirələr, flashback və ya gözlənilməz görüntülər yaşayıram.', ['hippocampus', 'amygdala']),
      q('Qorxulu yuxular görürəm və ya yuxum bu səbəbdən pozulur.', ['brainstem', 'occipital']),
      q('Hadisəni xatırladan yer, insan və ya söhbətlərdən qaçıram.', ['prefrontal', 'amygdala']),
      q('Həmişə hazır, diksinən və ya "keşikdə" olduğumu hiss edirəm.', ['brainstem', 'amygdala', 'acc']),
      q('Emosional küt olmuşam, insanlardan uzaqlaşmışam və ya günahkarlıq hiss edirəm.', ['prefrontal', 'temporal']),
    ],
  },
  {
    id: 'ocd',
    name: 'Obsesif-kompulsiv pozuntu (OKP)',
    icon: '🔁',
    category: 'Narahatlıq pozuntuları',
    desc: 'Təkrarlanan istəmədiyim fikirlər və ritual davranışlar',
    profile: 'hyper',
    help: 'Klinik psixoloq; OKP üçün "məruz qalma və cavabın qarşısının alınması" (ERP) terapiyası əsas üsuldur.',
    questions: [
      q('İstəmədiyim, narahat edən fikirlər və ya obrazlar təkrar-təkrar ağlıma gəlir.', ['acc', 'prefrontal']),
      q('Bir şeyi dəfələrlə yoxlayıram, yuyuram, sayıram və ya düzürəm.', ['basal', 'motor']),
      q('Ritualı etməsəm pis bir şey olacağı hissi məni narahat edir.', ['amygdala', 'acc']),
      q('Bu fikir və ritualar gündə bir saatdan çox vaxtımı alır.', ['basal', 'prefrontal']),
      q('Hər şeyin "tam düzgün", simmetrik və ya müəyyən qaydada olması mənim üçün vacibdir.', ['parietal', 'basal']),
    ],
  },
  {
    id: 'adhd',
    name: 'Diqqət çatışmazlığı və hiperaktivlik (DEHB)',
    icon: '🎯',
    category: 'Neyro-inkişaf',
    desc: 'Diqqəti saxlamaq, planlamaq və impulsları idarə etmək çətinliyi',
    profile: 'slow',
    help: 'Psixiatr və ya klinik psixoloq tərəfindən qiymətləndirmə; davranış strategiyaları, koçinq və bəzən dərman dəstəyi.',
    questions: [
      q('Diqqətimi toplamaq və işi sonadək çatdırmaq mənim üçün çətindir.', ['prefrontal', 'parietal']),
      q('Əşyaları itirirəm, görüşləri unuduram, vaxtı və planı idarə edə bilmirəm.', ['prefrontal', 'hippocampus']),
      q('Yerimdə rahat otura bilmirəm, daxili tələskənlik və ya narahatlıq hiss edirəm.', ['motor', 'basal']),
      q('Düşünmədən danışır, qərar verir və ya hərəkət edirəm.', ['prefrontal', 'basal']),
      q('Kiçik maraqlı şeylər məni asanlıqla əsas işdən yayındırır.', ['parietal', 'acc', 'cerebellum']),
    ],
  },
  {
    id: 'bipolar',
    name: 'Bipolyar əlamətlər / əhval dəyişkənliyi',
    icon: '🎢',
    category: 'Əhval pozuntuları',
    desc: 'Yüksək enerji dövrləri ilə dərin çöküşlərin növbələşməsi',
    profile: 'neutral',
    help: 'Psixiatr qiymətləndirməsi vacibdir; əhval stabilləşdiricilər və psixoterapiya, yuxu rejiminin qorunması.',
    questions: [
      q('Bəzən enerjim həddindən artıq yüksək olur, az yatsam da yorulmuram.', ['brainstem', 'basal']),
      q('Fikirlərim çox sürətlə axır, normaldan çox və sürətli danışıram.', ['prefrontal', 'temporal']),
      q('Yüksək əhvalda risk götürürəm: nəzarətsiz xərcləmə, ani qərarlar.', ['prefrontal', 'basal']),
      q('Günlər və ya həftələr ərzində yüksək əhvaldan dərin çöküşə keçid yaşayıram.', ['amygdala', 'acc']),
      q('Əhval dəyişkənliyi iş, təhsil və ya münasibətlərimə ciddi təsir edir.', ['acc', 'prefrontal']),
    ],
  },
  {
    id: 'insomnia',
    name: 'Yuxusuzluq',
    icon: '🌙',
    category: 'Yuxu',
    desc: 'Yuxuya getmək, yuxunu saxlamaq və ya dincəlmək çətinliyi',
    profile: 'hyper',
    help: 'Yuxu həkimi və ya klinik psixoloq; yuxusuzluq üçün KDT-İ və yuxu gigiyenası ən effektiv yanaşmadır.',
    questions: [
      q('Yuxuya getmək mənə 30 dəqiqədən çox vaxt aparır.', ['brainstem', 'prefrontal']),
      q('Gecə tez-tez oyanıram və yenidən yata bilmirəm.', ['brainstem', 'hippocampus']),
      q('Səhər yorğun, yuxusuz və əhvalsız oyanıram.', ['cerebellum', 'brainstem']),
      q('Yuxusuzluğa görə gündüz diqqətim və yaddaşım pisləşir.', ['prefrontal', 'hippocampus']),
      q('Yatmazdan əvvəl fikirlərim dayanmır, narahatlıq edirəm.', ['acc', 'amygdala']),
    ],
  },
  {
    id: 'stress',
    name: 'Stress və emosional tükənmə',
    icon: '🔥',
    category: 'Stress',
    desc: 'İş, təhsil və ya həyat yükündən yaranan yorğunluq',
    profile: 'hyper',
    help: 'Yük və rejimin yenidən qurulması, relaksasiya texnikaları; uzun çəkərsə psixoloq dəstəyi.',
    questions: [
      q('İşdə, təhsildə və ya məsuliyyətlərdə özümü tükənmiş hiss edirəm.', ['prefrontal', 'brainstem']),
      q('Kiçik məsələlər məni tez əsəbiləşdirir və ya göz yaşına gətirir.', ['amygdala', 'acc']),
      q('Başağrısı, mədə problemləri və ya əzələ gərginliyi tez-tez olur.', ['brainstem', 'parietal']),
      q('Motivasiyam və məhsuldarlığım əhəmiyyətli dərəcədə azalıb.', ['basal', 'prefrontal']),
      q('Dincəlmək və işdən "ayrılmaq" mənim üçün çətindir.', ['acc', 'hippocampus']),
    ],
  },
  {
    id: 'anger',
    name: 'Qəzəb və aqressiya',
    icon: '😤',
    category: 'Davranış',
    desc: 'Qəzəbi idarə etməkdə çətinlik',
    profile: 'hyper',
    help: 'Klinik psixoloq; qəzəbin idarə olunması proqramları, emosional tənzimləmə və nəfəs məşqləri.',
    questions: [
      q('Qəfil və güclü qəzəb partlayışları yaşayıram.', ['amygdala', 'prefrontal']),
      q('Qəzəblənəndən sonra tez-tez peşman oluram.', ['prefrontal', 'acc']),
      q('Qəzəbli anda qışqırıram, əşyaları atıram və ya fiziki aqressiya göstərirəm.', ['motor', 'amygdala']),
      q('Qəzəbim yaxın münasibətlərimə və ya işimə zərər verir.', ['prefrontal', 'temporal']),
      q('Əsəbi anda ürək döyüntüsü, üzün qızarması və bədəndə gərginlik olur.', ['brainstem', 'amygdala']),
    ],
  },
  {
    id: 'addiction',
    name: 'Asılılıq (maddə, qumar, rəqəmsal)',
    icon: '🔗',
    category: 'Asılılıq',
    desc: 'Alkoqol, nikotin, qumar, telefon və ya digər asılılıqlar',
    profile: 'slow',
    help: 'Narkoloq və ya asılılıq üzrə psixoloq; motivasiyaedici müsahibə, KDT və dəstək qrupları.',
    questions: [
      q('Müəyyən maddəyə və ya davranışa (alkoqol, siqaret, qumar, telefon və s.) güclü istək hiss edirəm.', ['basal', 'prefrontal']),
      q('Azaltmağa və ya tərk etməyə çalışmışam, amma alınmayıb.', ['prefrontal', 'acc']),
      q('Vaxtımın böyük hissəsi bunu əldə etmək, istifadə etmək və ya ondan sonra özümə gəlməyə gedir.', ['basal', 'hippocampus']),
      q('Bu səbəbdən iş, ailə və ya məsuliyyətlərimə zərər dəyir.', ['prefrontal', 'acc']),
      q('İstifadə etməyəndə narahatlıq, əsəbilik, titrəmə və ya yuxu pozuntusu yaşayıram.', ['brainstem', 'amygdala']),
    ],
  },
  {
    id: 'eating',
    name: 'Yemə pozuntuları',
    icon: '🍽️',
    category: 'Davranış',
    desc: 'Yemək, çəki və bədən obrazı ilə bağlı problemlər',
    profile: 'neutral',
    help: 'Yemə pozuntuları üzrə mütəxəssis komandası (psixoloq, həkim, diyetoloq); erkən müdaxilə vacibdir.',
    questions: [
      q('Yemək, çəki və bədən görünüşü barədə düşüncələr zehnimdə üstünlük təşkil edir.', ['prefrontal', 'parietal']),
      q('Nəzarətsiz şəkildə çox miqdarda yemək yeyirəm və dayana bilmirəm.', ['basal', 'amygdala']),
      q('Çəkini nəzarətdə saxlamaq üçün qusma, aclıq və ya həddindən artıq idmandan istifadə edirəm.', ['prefrontal', 'brainstem']),
      q('Güzgüdə özümü real olduğumdan fərqli, daha dolğun görürəm.', ['parietal', 'occipital']),
      q('Yedikdən sonra günahkarlıq və ya utanc hiss edirəm.', ['acc', 'amygdala']),
    ],
  },
  {
    id: 'grief',
    name: 'Yas və itki',
    icon: '🕯️',
    category: 'Travma',
    desc: 'Yaxın insanın itkisindən sonra yaşanan çətin hisslər',
    profile: 'slow',
    help: 'Yas psixoterapiyası, yaxınların dəstəyi; 6 aydan çox davam edən güclü simptomlarda psixoloq.',
    questions: [
      q('İtkini qəbul etmək mənim üçün hələ də çox çətindir.', ['prefrontal', 'hippocampus']),
      q('İtirdiyim insanı xatırlayanda çox güclü kədər və ya göz yaşı gəlir.', ['amygdala', 'temporal']),
      q('Gündəlik həyata və vəzifələrə qayıtmaq mənə çətindir.', ['prefrontal', 'basal']),
      q('İtkidən sonra yuxum və iştaham pozulub.', ['brainstem', 'cerebellum']),
      q('İnsanlardan uzaqlaşmışam və təcrid olunmuş hiss edirəm.', ['acc', 'temporal']),
    ],
  },
  {
    id: 'selfesteem',
    name: 'Aşağı özgüvən',
    icon: '🪞',
    category: 'Şəxsiyyət',
    desc: 'Özünü dəyərsiz və ya yetərsiz hesab etmək',
    profile: 'slow',
    help: 'Psixoloq ilə özünüqəbul və şəfqət yönümlü terapiya, düşüncə qeydləri və kiçik uğur planı.',
    questions: [
      q('Özümü başqalarından aşağı və ya yetərsiz hesab edirəm.', ['prefrontal', 'acc']),
      q('Tərifləri qəbul etmək mənə çətindir, onlara inanmıram.', ['temporal', 'prefrontal']),
      q('Səhv etdikdən sonra özümü çox sərt tənqid edirəm.', ['acc', 'amygdala']),
      q('Qərar verərkən özümə güvənmirəm.', ['prefrontal', 'basal']),
      q('Tez-tez utanc və ya "kifayət qədər yaxşı deyiləm" hissi keçirirəm.', ['amygdala', 'hippocampus']),
    ],
  },
  {
    id: 'psychosis',
    name: 'Psixotik əlamətlər (hallüsinasiya, paranoya)',
    icon: '👁️',
    category: 'Psixotik spektr',
    desc: 'Realliqla əlaqənin pozulması, şübhə və qeyri-adi qavrayışlar',
    profile: 'neutral',
    help: 'Bu əlamətlər psixiatr tərəfindən təcili qiymətləndirilməlidir. Erkən müalicə nəticəni xeyli yaxşılaşdırır.',
    questions: [
      q('Başqalarının eşitmədiyi səslər eşidirəm.', ['temporal', 'amygdala']),
      q('Kiminsə məni izlədiyinə və ya mənə zərər vermək istədiyinə dair güclü şübhələrim var.', ['amygdala', 'prefrontal']),
      q('Başqalarının görmədiyi şeyləri görürəm və ya qeyri-adi qavrayışlar yaşayıram.', ['occipital', 'parietal']),
      q('Fikirlərim qarışır, danışığım başqaları üçün başa düşülməz olur.', ['temporal', 'prefrontal']),
      q('Real olanla qeyri-real olanı ayırd etmək mənə çətindir.', ['prefrontal', 'hippocampus', 'basal'], true),
    ],
  },
  {
    id: 'autism',
    name: 'Autizm spektrinə xas əlamətlər',
    icon: '🧠',
    category: 'Neyro-inkişaf',
    desc: 'Sosial ünsiyyət, rutin və hissi həssaslıq xüsusiyyətləri',
    profile: 'neutral',
    help: 'Böyüklər və uşaqlar üçün autizm spektri üzrə ixtisaslaşmış mütəxəssis tərəfindən rəsmi qiymətləndirmə.',
    questions: [
      q('Sosial ipucları, jestlər və ya ironiyanı başa düşmək mənim üçün çətindir.', ['temporal', 'prefrontal']),
      q('Rutin və ya plan dəyişəndə güclü narahatlıq keçirirəm.', ['prefrontal', 'basal']),
      q('Səs, işıq, toxunuş və ya qoxuya qeyri-adi dərəcədə həssasam.', ['parietal', 'occipital']),
      q('Məhdud, lakin çox dərin maraqlarım və ya təkrarlanan hərəkətlərim var.', ['basal', 'motor']),
      q('Göz təması qurmaq və söhbəti davam etdirmək mənə çətindir.', ['temporal', 'amygdala']),
    ],
  },
  {
    id: 'memory',
    name: 'Yaddaş və koqnitiv çətinliklər',
    icon: '🗂️',
    category: 'Koqnisiya',
    desc: 'Unutqanlıq, düşünmə və planlama çətinlikləri',
    profile: 'slow',
    help: 'Nevroloq və neyropsixoloq tərəfindən koqnitiv testlər; B12, qalxanvari vəz və yuxu yoxlanışı.',
    questions: [
      q('Yaxın zamanda baş vermiş hadisələri və söhbətləri unuduram.', ['hippocampus', 'temporal']),
      q('Əşyaların yerini, adları və ya tarixləri xatırlamaqda çətinlik çəkirəm.', ['hippocampus', 'parietal']),
      q('Tanış yerlərdə itirir və ya yol tapmaqda çətinlik çəkirəm.', ['parietal', 'hippocampus']),
      q('Danışarkən lazım olan sözü tapa bilmirəm.', ['temporal', 'prefrontal']),
      q('Çoxaddımlı və mürəkkəb işləri planlamaq və yerinə yetirmək mənə çətindir.', ['prefrontal', 'cerebellum']),
    ],
  },
  {
    id: 'personality',
    name: 'Emosional qeyri-sabitlik (sərhəd əlamətləri)',
    icon: '🌊',
    category: 'Şəxsiyyət',
    desc: 'Güclü emosiya dalğaları və münasibətlərdə qeyri-sabitlik',
    profile: 'hyper',
    help: 'Dialektik davranış terapiyası (DBT) və ya sxem terapiyası üzrə təcrübəli klinik psixoloq.',
    questions: [
      q('Emosiyalarım qəfil və güclü şəkildə dəyişir.', ['amygdala', 'prefrontal']),
      q('Tərk ediləcəyimdən və ya tək qalacağımdan çox qorxuram.', ['amygdala', 'hippocampus']),
      q('Münasibətlərdə insanları ya tam ideallaşdırır, ya da tam dəyərsizləşdirirəm.', ['prefrontal', 'acc']),
      q('Emosional yükdən qurtulmaq üçün impulsiv davranışlara (xərcləmə, risk, özünəzərər) yönəlirəm.', ['basal', 'prefrontal']),
      q('Daxili boşluq hissi və kim olduğum barədə qeyri-müəyyənlik yaşayıram.', ['acc', 'temporal']),
    ],
  },
  {
    id: 'somatic',
    name: 'Sağlamlıq narahatlığı (hipoxondriya)',
    icon: '🩺',
    category: 'Narahatlıq pozuntuları',
    desc: 'Ciddi xəstəliyi olduğuna dair davamlı qorxu',
    profile: 'hyper',
    help: 'Tibbi yoxlanışdan sonra klinik psixoloq; KDT sağlamlıq narahatlığında effektivdir.',
    questions: [
      q('Ciddi bir xəstəliyim olduğu qorxusu məni tərk etmir.', ['amygdala', 'acc']),
      q('Həkim yoxlamasından və normal analizlərdən sonra da sakitləşmirəm.', ['prefrontal', 'acc']),
      q('Bədənimdəki siqnalları davamlı yoxlayır və izləyirəm.', ['parietal', 'brainstem']),
      q('Səbəbi tapılmayan ağrılar, yorğunluq və ya digər fiziki şikayətlərim var.', ['brainstem', 'parietal']),
      q('Bu narahatlıq gündəlik həyatıma və işimə təsir edir.', ['prefrontal', 'hippocampus']),
    ],
  },
  {
    id: 'dissociation',
    name: 'Dissosiasiya / derealizasiya',
    icon: '🌫️',
    category: 'Travma',
    desc: 'Özündən və ya ətraf aləmdən ayrılma hissi',
    profile: 'neutral',
    help: 'Travma və dissosiasiya üzrə ixtisaslaşmış klinik psixoloq; "yerləşdirmə" (grounding) texnikaları kömək edir.',
    questions: [
      q('Özümü bədənimdən kənarda, sanki kənardan izləyirmiş kimi hiss edirəm.', ['parietal', 'temporal']),
      q('Ətrafdakı dünya mənə qeyri-real, dumanlı və ya "film" kimi görünür.', ['occipital', 'parietal']),
      q('Bəzi vaxtları və ya hadisələri heç xatırlamıram.', ['hippocampus', 'temporal']),
      q('Hisslərim küt, sanki emosiyalarım "söndürülüb".', ['prefrontal', 'amygdala']),
      q('Stress anında özümü "ayrılmış" və ya "donub qalmış" hiss edirəm.', ['amygdala', 'brainstem']),
    ],
  },
];
