// Dilbilgisi konu sayfalarına eklenen derinleştirme bölümleri (tools/seo-konu.mjs sayfaya yerleştirir).
//
// Neden: Search Console (26 Aralık 2026) 193 konu sayfasının yaklaşık 100'ünün "Tarandı, dizine eklenmedi"
// kaldığını gösterdi; sayfaların hepsi 284–513 kelimeydi. Karar: önce gösterim alan konular derinleşir,
// sonuç ölçülür, işe yarayan bölüm türü ötekilere yayılır. Bölüm başlıkları arayanın yazdığı kalıpla kuruldu
// ("can ne demek", "must have to farkı", "past continuous zaman zarfları", "despite kullanımı").
//
// Biçim: konu -> bölümler. Bölüm: { h: başlık, b: [parça...] }. Parça türleri:
//   ['p', 'metin']                         paragraf
//   ['t', ['başlık', ...], [[hücre, ...]]] tablo
//   ['e', [['English.', 'Türkçesi.']]]     örnek cümleler (sayfadaki öteki örneklerle aynı görünüm)
//   ['l', 'bağlantı metni', 'konu-klasörü'] başka konuya bağlantı
// Metinler düz yazıdır; HTML'e çevirirken kaçış seo-konu.mjs'te yapılır. Yeni konu eklerken sayfanın
// kendi bölümlerinde zaten yazanı tekrar etme: burası sayfada olmayan soruları cevaplar.
export const EK = {
  'a1-10-can-can-t': [
    { h: 'can ne demek?', b: [
      ['p', 'can, Türkçedeki "-ebilmek / -abilmek" ekinin karşılığıdır. Tek başına çevrilmez; yanındaki fiile "-ebil" anlamı katar.'],
      ['t', ['İngilizce', 'Türkçesi'], [
        ['I can drive.', 'Araba kullanabilirim.'],
        ['I can\'t drive.', 'Araba kullanamam.'],
        ['Can you drive?', 'Araba kullanabilir misin?'],
        ['Yes, I can.', 'Evet, kullanabilirim.'],
        ['No, he can\'t.', 'Hayır, kullanamaz.'],
        ['Can I have a coffee?', 'Bir kahve alabilir miyim?'],
      ]],
    ] },
    { h: 'can nerede kullanılır?', b: [
      ['t', ['İşlev', 'Örnek', 'Türkçesi'], [
        ['Yetenek', 'She can speak three languages.', 'Üç dil konuşabiliyor.'],
        ['İzin isteme', 'Can I use your phone?', 'Telefonunu kullanabilir miyim?'],
        ['İzin verme, yasak', 'You can sit here. / You can\'t smoke here.', 'Buraya oturabilirsin. / Burada sigara içemezsin.'],
        ['Rica', 'Can you open the door, please?', 'Kapıyı açar mısın lütfen?'],
        ['Teklif', 'Can I help you?', 'Yardım edebilir miyim?'],
        ['Genel olasılık', 'It can be very cold in January.', 'Ocakta hava çok soğuk olabilir.'],
      ]],
    ] },
    { h: 'can ile do farkı', b: [
      ['p', '"Do you swim?" alışkanlığı sorar: yüzer misin, yüzmeye gider misin? "Can you swim?" yeteneği sorar: yüzmeyi biliyor musun? can\'li cümlede do, does ya da don\'t kullanılmaz; soru ve olumsuz can\'in kendisiyle yapılır. "Do you can swim?" ve "I don\'t can swim" yanlıştır.'],
      ['e', [
        ['Do you play chess?', 'Satranç oynar mısın? (alışkanlık)'],
        ['Can you play chess?', 'Satranç oynamayı biliyor musun? (yetenek)'],
      ]],
    ] },
    { h: 'can\'t, cannot, can not: hangisi doğru?', b: [
      ['p', 'can\'t konuşmada ve gündelik yazıda, cannot resmî yazıda kullanılır; ikisi aynı anlamdadır. cannot bitişik yazılır. Ayrı yazılan "can not" olumsuz için kullanılmaz.'],
    ] },
    { h: 'can\'in ikinci ve üçüncü hâli', b: [
      ['p', 'can\'in ikinci hâli could\'dur. Üçüncü hâli (V3) yoktur; gelecek ve perfect zamanlarda yerine be able to gelir.'],
      ['t', ['Zaman', 'Biçim', 'Örnek'], [
        ['Şimdi', 'can', 'I can come today.'],
        ['Geçmiş', 'could / was able to', 'I couldn\'t come yesterday.'],
        ['Gelecek', 'will be able to', 'I will be able to come tomorrow.'],
        ['Present perfect', 'have been able to', 'I haven\'t been able to sleep.'],
      ]],
    ] },
    { h: '"I am can" neden yanlış?', b: [
      ['p', 'can yardımcı fiildir; am, is ya da are ile birlikte kullanılmaz. "Ben yapabilirim" demek için "I can do it" yeterlidir. Aynı nedenle "I am can", "She is can" ve "I can am" yanlıştır.'],
    ] },
  ],

  'a2-13-must-have-to-mustn-t-don-t-have-to': [
    { h: 'must, have to, mustn\'t, don\'t have to ne demek?', b: [
      ['t', ['Kalıp', 'Türkçesi', 'Örnek', 'Örneğin Türkçesi'], [
        ['must', '-meli, zorunda (konuşana göre)', 'You must see this film.', 'Bu filmi görmelisin.'],
        ['have to', 'zorunda (kural, dış koşul)', 'I have to get up at six.', 'Altıda kalkmak zorundayım.'],
        ['mustn\'t', '-memeli, yasak', 'You mustn\'t tell anyone.', 'Kimseye söylememelisin.'],
        ['don\'t have to', 'zorunda değil, gerek yok', 'You don\'t have to pay.', 'Ödemek zorunda değilsin.'],
      ]],
    ] },
    { h: 'must ile have to farkı', b: [
      ['p', 'Olumlu cümlede fark küçüktür ve çoğu yerde ikisi de olur. must, zorunluluğu konuşan kişi koyduğunda seçilir: bir tavsiye, güçlü bir istek, bir uyarı levhası. have to, zorunluluk başka yerden geldiğinde seçilir: iş kuralı, yasa, randevu, koşullar. Asıl fark olumsuzda çıkar: mustn\'t yasaklar, don\'t have to serbest bırakır.'],
      ['e', [
        ['I must stop smoking.', 'Sigarayı bırakmalıyım. (kendi kararım)'],
        ['I have to stop smoking. Doctor\'s orders.', 'Sigarayı bırakmak zorundayım. Doktor öyle dedi.'],
        ['You mustn\'t park here.', 'Buraya park etmemelisin, yasak.'],
        ['You don\'t have to park here.', 'Buraya park etmek zorunda değilsin, başka yer de var.'],
      ]],
    ] },
    { h: 'Geçmişte ve gelecekte: had to, will have to', b: [
      ['p', 'must\'ın geçmiş ve gelecek biçimi yoktur; bu zamanlarda have to çekimlenir.'],
      ['t', ['Zaman', 'Zorunluluk', 'Zorunluluk yok'], [
        ['Şimdi', 'must / have to', 'don\'t have to'],
        ['Geçmiş', 'had to', 'didn\'t have to'],
        ['Gelecek', 'will have to', 'won\'t have to'],
      ]],
      ['e', [
        ['I had to work last Saturday.', 'Geçen cumartesi çalışmak zorunda kaldım.'],
        ['We didn\'t have to wait.', 'Beklemek zorunda kalmadık.'],
        ['You\'ll have to show your ID.', 'Kimliğini göstermen gerekecek.'],
      ]],
    ] },
    { h: 'Soru nasıl sorulur?', b: [
      ['p', 'Günlük dilde soru have to ile sorulur. "Must I...?" doğrudur ama resmî durur. have to yardımcı fiil değildir; soru ve olumsuzda do, does ya da did gerekir.'],
      ['e', [
        ['Do we have to wear a tie?', 'Kravat takmak zorunda mıyız?'],
        ['Does he have to work on Sundays?', 'Pazar günleri çalışmak zorunda mı?'],
        ['Did you have to pay?', 'Ödemek zorunda kaldın mı?'],
      ]],
    ] },
    { h: 'must\'ın ikinci anlamı: güçlü tahmin', b: [
      ['p', 'must, zorunluluk dışında "kesin öyledir, -miş olmalı" anlamında da kullanılır. Bu anlamda olumsuzu mustn\'t değil can\'t olur.'],
      ['e', [
        ['You must be tired.', 'Yorgun olmalısın.'],
        ['That can\'t be true.', 'Bu doğru olamaz.'],
      ]],
      ['l', 'Tahmin anlamının ayrıntısı: Modals of deduction', 'b1-13-modals-of-deduction-present'],
    ] },
  ],

  'a1-06-have-got-has-got': [
    { h: 'have got / has got ne demek?', b: [
      ['p', 'have got "sahip olmak" demektir, ama Türkçeye çoğu zaman "var" ile çevrilir: sahip özne olur, sahip olunan şey nesne.'],
      ['t', ['İngilizce', 'Türkçesi'], [
        ['I\'ve got a car.', 'Arabam var.'],
        ['She has got a cat.', 'Onun bir kedisi var.'],
        ['They have got a big house.', 'Onların büyük bir evi var.'],
        ['Ayşe has got a red bag.', 'Ayşe\'nin kırmızı bir çantası var.'],
        ['Have you got a minute?', 'Bir dakikan var mı?'],
        ['He hasn\'t got any money.', 'Hiç parası yok.'],
      ]],
    ] },
    { h: 'have got ile has got farkı', b: [
      ['p', 'Anlam aynıdır; fark öznededir. I, you, we ve they ile have got; he, she, it ve tekil isimlerle (my brother, Ayşe, the dog) has got kullanılır. Olumsuz ve soruda da aynı kural geçerlidir: haven\'t got / hasn\'t got, Have they got...? / Has he got...?'],
    ] },
    { h: 'have got ile have farkı', b: [
      ['t', ['', 'have got', 'have'], [
        ['Olumlu', 'I\'ve got a car.', 'I have a car.'],
        ['Olumsuz', 'I haven\'t got a car.', 'I don\'t have a car.'],
        ['Soru', 'Have you got a car?', 'Do you have a car?'],
        ['Kısa cevap', 'Yes, I have.', 'Yes, I do.'],
        ['Geçmiş', 'kullanılmaz', 'I had a car.'],
        ['Yaygın olduğu yer', 'İngiliz İngilizcesi, konuşma dili', 'Amerikan İngilizcesi ve her yer'],
      ]],
      ['p', 'İki yapı birbirine karıştırılmaz: "Do you have got a car?" ve "I don\'t have got" yanlıştır.'],
    ] },
    { h: 'have got ne zaman kullanılmaz?', b: [
      ['p', 'have got yalnızca sahiplik, akrabalık, özellik ve hastalık anlatır. have\'in eylem anlamlarında (yemek yemek, duş almak, vakit geçirmek) got eklenmez. Geçmiş ve gelecek zamanda da kullanılmaz; orada have çekimlenir.'],
      ['e', [
        ['I have breakfast at seven.', 'Yedide kahvaltı ederim.'],
        ['She is having a shower.', 'Duş alıyor.'],
        ['We had a dog when I was a child.', 'Çocukken bir köpeğimiz vardı.'],
        ['I will have more time next week.', 'Gelecek hafta daha çok vaktim olacak.'],
      ]],
    ] },
    { h: '\'s got: is mi, has mı?', b: [
      ['p', 'Kısaltmada \'s hem is hem has olabilir. Arkasından got geliyorsa has\'tir: He\'s got a new job = He has got a new job. Arkasından sıfat, isim ya da -ing geliyorsa is\'tir: He\'s tired = He is tired.'],
    ] },
  ],

  'a2-01-past-continuous': [
    { h: 'Past continuous ne zaman kullanılır?', b: [
      ['t', ['Kullanım', 'Örnek', 'Türkçesi'], [
        ['Geçmişte belli bir anda süren eylem', 'At ten o\'clock I was sleeping.', 'Saat onda uyuyordum.'],
        ['Yarıda kesilen eylem', 'I was cooking when the phone rang.', 'Telefon çaldığında yemek yapıyordum.'],
        ['Aynı anda süren iki eylem', 'While I was studying, my brother was watching TV.', 'Ben ders çalışırken kardeşim televizyon izliyordu.'],
        ['Hikâyede arka plan', 'It was getting dark and people were going home.', 'Hava kararıyordu ve insanlar evlerine gidiyordu.'],
        ['Geçici durum', 'I was living in İzmir at that time.', 'O sıralar İzmir\'de yaşıyordum.'],
      ]],
    ] },
    { h: 'Past continuous zaman zarfları', b: [
      ['p', 'Bu zamanla en sık görülen ifadeler eylemin sürdüğü anı ya da süreyi gösterir.'],
      ['t', ['İfade', 'Türkçesi', 'Örnek'], [
        ['while', '-ken', 'While we were waiting, it started to rain.'],
        ['when', '-dığında', 'When I arrived, they were having lunch.'],
        ['at six o\'clock', 'saat altıda', 'At six o\'clock she was driving home.'],
        ['at that time / at that moment', 'o sıralar / o anda', 'At that time I was working in a bank.'],
        ['all day / all night / all morning', 'bütün gün / gece / sabah', 'It was snowing all night.'],
        ['this time yesterday / last year', 'dün / geçen yıl bu saatlerde', 'This time last year we were travelling in Spain.'],
      ]],
      ['p', 'while\'dan sonra genellikle past continuous, when\'den sonra genellikle past simple gelir.'],
    ] },
    { h: 'Past continuous ile past simple farkı', b: [
      ['p', 'Past simple eylemi olup bitmiş bir bütün olarak anlatır; past continuous o sırada sürmekte olduğunu söyler. Fark en iyi when ile görülür: ikinci cümlede yemek, o gelmeden önce başlamıştır.'],
      ['e', [
        ['When she arrived, we had dinner.', 'O gelince yemek yedik. (önce geldi, sonra yedik)'],
        ['When she arrived, we were having dinner.', 'O geldiğinde yemek yiyorduk. (yemek sürüyordu)'],
      ]],
      ['l', 'İki zamanın birlikte kullanımı: Past simple vs past continuous', 'a2-02-past-simple-vs-past-continuous-when-while'],
    ] },
    { h: '-ing eki nasıl yazılır?', b: [
      ['t', ['Kural', 'Örnek'], [
        ['Çoğu fiil: -ing eklenir', 'work → working, read → reading'],
        ['Okunmayan -e ile biten: e düşer', 'write → writing, make → making'],
        ['Tek heceli, sesli + sessiz ile biten: son harf çiftlenir', 'run → running, sit → sitting'],
        ['-ie ile biten: -ying olur', 'lie → lying, die → dying'],
      ]],
    ] },
    { h: 'Hangi fiiller past continuous ile kullanılmaz?', b: [
      ['p', 'Durum bildiren fiiller süren bir eylem anlatmadığı için -ing almaz: know, want, like, love, hate, need, believe, understand, remember, belong. Bu fiillerle past simple kullanılır; Türkçesi yine "-iyordu" olabilir.'],
      ['e', [
        ['I knew the answer.', 'Cevabı biliyordum.'],
        ['She wanted to leave.', 'Gitmek istiyordu.'],
        ['We didn\'t understand the question.', 'Soruyu anlamıyorduk.'],
      ]],
    ] },
  ],

  'a1-02-subject-pronouns-possessive-adjectives': [
    { h: 'his, her, their farkı', b: [
      ['p', 'Üçü de Türkçeye "onun / onların" diye çevrilir. Seçim sahip olunan şeye göre değil, sahibe göre yapılır: sahip erkekse his, kadınsa her, birden fazla kişiyse their.'],
      ['e', [
        ['Ali loves his mother.', 'Ali annesini seviyor.'],
        ['Elif loves her father.', 'Elif babasını seviyor.'],
        ['Ali and Elif love their children.', 'Ali ve Elif çocuklarını seviyor.'],
      ]],
      ['p', '"Ali loves her mother" cümlesi de doğrudur ama anlamı değişir: Ali, başka bir kadının annesini seviyor.'],
    ] },
    { h: 'I, you, we, they ve he, she, it: fiil nasıl değişir?', b: [
      ['p', 'İngilizcede fiili değiştiren şey öznenin hangi grupta olduğudur. Bu yüzden zamirler çoğu konuda üç grup hâlinde gösterilir.'],
      ['t', ['Özne', 'to be', 'Geniş zaman', 'have got'], [
        ['I', 'am', 'work', 'have got'],
        ['you / we / they', 'are', 'work', 'have got'],
        ['he / she / it', 'is', 'works', 'has got'],
      ]],
    ] },
    { h: 'its ile it\'s, your ile you\'re, their ile there', b: [
      ['t', ['Yazılış', 'Ne demek', 'Örnek'], [
        ['its', 'onun (iyelik)', 'The cat is in its bed.'],
        ['it\'s', 'it is / it has', 'It\'s cold today.'],
        ['your', 'senin', 'Is this your pen?'],
        ['you\'re', 'you are', 'You\'re late.'],
        ['their', 'onların', 'Their house is big.'],
        ['there', 'orada / var', 'There is a park near here.'],
        ['they\'re', 'they are', 'They\'re at home.'],
      ]],
      ['p', 'Okunuşları aynı ya da çok yakındır. Yazarken kesme işaretli olanı açarak dene: "it is bed" anlamsızsa doğrusu its\'tir.'],
    ] },
    { h: 'you: sen mi, siz mi?', b: [
      ['p', 'İngilizcede "sen" ve "siz" ayrımı yoktur; ikisi de you\'dur ve fiil hep are ile çekilir. Tek kişiye de "you are" denir; "you is" yanlıştır. Kaç kişiye seslenildiği bağlamdan anlaşılır.'],
    ] },
    { h: 'Şahıs zamiri ile iyelik sıfatı nasıl ayırt edilir?', b: [
      ['p', 'Zamir tek başına durur ve fiilden önce gelir. İyelik sıfatı tek başına duramaz; hemen arkasından bir isim ister.'],
      ['e', [
        ['She is a doctor.', 'O bir doktor.'],
        ['Her sister is a doctor.', 'Onun kız kardeşi doktor.'],
        ['They live in Ankara.', 'Ankara\'da yaşıyorlar.'],
        ['Their parents live in Ankara.', 'Anne babaları Ankara\'da yaşıyor.'],
      ]],
    ] },
  ],

  'b1-26-although-however-despite-introduction': [
    { h: 'although, however, despite ne demek?', b: [
      ['t', ['Bağlaç', 'Türkçesi', 'Örnek', 'Örneğin Türkçesi'], [
        ['although', '-masına rağmen, -dığı hâlde', 'Although he studied hard, he failed.', 'Çok çalışmasına rağmen kaldı.'],
        ['even though', '-dığı hâlde (daha güçlü)', 'Even though I was tired, I went.', 'Yorgun olduğum hâlde gittim.'],
        ['however', 'ancak, bununla birlikte', 'He studied hard. However, he failed.', 'Çok çalıştı. Ancak kaldı.'],
        ['despite / in spite of', '-e rağmen', 'Despite his hard work, he failed.', 'Sıkı çalışmasına rağmen kaldı.'],
      ]],
    ] },
    { h: 'Aynı cümle üç biçimde', b: [
      ['p', 'Anlam değişmez; değişen, bağlacın arkasından gelen yapı ve noktalamadır.'],
      ['e', [
        ['Although the hotel was expensive, we stayed there.', 'Otel pahalı olmasına rağmen orada kaldık.'],
        ['The hotel was expensive. However, we stayed there.', 'Otel pahalıydı. Ancak orada kaldık.'],
        ['Despite the high price, we stayed at the hotel.', 'Yüksek fiyata rağmen otelde kaldık.'],
        ['Despite the hotel being expensive, we stayed there.', 'Otelin pahalı olmasına rağmen orada kaldık.'],
      ]],
    ] },
    { h: 'despite kullanımı', b: [
      ['p', 'despite\'tan sonra üç şey gelebilir: bir isim (despite the rain), bir -ing fiil (despite feeling ill) ya da the fact that + cümle (despite the fact that it was raining). Doğrudan özne + fiil gelemez. in spite of aynı anlamdadır ve aynı yapıları alır; of yalnızca in spite ile kullanılır, despite ile kullanılmaz.'],
    ] },
    { h: 'Noktalama', b: [
      ['t', ['Bağlaç', 'Yeri', 'Noktalama', 'Örnek'], [
        ['although', 'cümle başında', 'iki bölüm arasına virgül', 'Although it was late, we went on.'],
        ['although', 'cümle ortasında', 'virgül gerekmez', 'We went on although it was late.'],
        ['however', 'ikinci cümlenin başında', 'öncesinde nokta, sonrasında virgül', 'It was late. However, we went on.'],
        ['however', 'cümle ortasında ya da sonunda', 'virgüllerle ayrılır', 'We, however, went on.'],
        ['despite', 'cümle başında', 'isim öbeğinden sonra virgül', 'Despite the late hour, we went on.'],
      ]],
    ] },
    { h: 'although mı, though mu, even though mu?', b: [
      ['p', 'Üçü de arkasından cümle alır. although yazıda, though konuşmada daha yaygındır. even though daha güçlüdür ve beklenmedik bir durumu vurgular. though ayrıca cümle sonunda "yine de" anlamıyla kullanılabilir; although böyle kullanılmaz.'],
      ['e', [
        ['Even though he is rich, he never spends money.', 'Zengin olduğu hâlde hiç para harcamaz.'],
        ['The film was long. I enjoyed it, though.', 'Film uzundu. Yine de hoşuma gitti.'],
      ]],
    ] },
    { h: 'but ile farkı', b: [
      ['p', 'but en yalın zıtlık bağlacıdır ve iki cümleyi tek cümlede birleştirir: It was late, but we went on. however daha resmîdir ve iki ayrı cümle arasında durur. although ise iki cümleden birini yan cümleye çevirir. Bir cümlede bunlardan yalnız biri kullanılır.'],
    ] },
  ],

  'c1-09-discourse-markers': [
    { h: 'Discourse markers ne demek?', b: [
      ['p', 'Discourse marker Türkçede "söylem belirteci" ya da "bağlayıcı ifade" diye geçer. Cümleye yeni bir bilgi eklemez; iki cümle ya da iki paragraf arasındaki ilişkiyi söyler: ekliyor muyum, karşı mı çıkıyorum, örnek mi veriyorum, konuyu mu değiştiriyorum. YDS ve YÖKDİL\'deki bağlaç sorularının bir bölümü bu ifadeleri sorar.'],
    ] },
    { h: 'En sık kullanılan discourse markers ve Türkçeleri', b: [
      ['t', ['Belirteç', 'Türkçesi', 'Örnek'], [
        ['however', 'ancak, bununla birlikte', 'The plan is risky. However, it may work.'],
        ['therefore', 'bu nedenle', 'Sales fell. Therefore, the budget was cut.'],
        ['moreover', 'üstelik, ayrıca', 'The flat is small. Moreover, it is far from the centre.'],
        ['in fact', 'aslında, hatta', 'He isn\'t lazy. In fact, he works twelve hours a day.'],
        ['on the other hand', 'öte yandan', 'The job pays well. On the other hand, the hours are long.'],
        ['as a result', 'sonuç olarak', 'It rained for days. As a result, the roads were closed.'],
        ['for instance', 'örneğin', 'Some birds, for instance penguins, cannot fly.'],
        ['in other words', 'başka bir deyişle', 'He was let go. In other words, he lost his job.'],
        ['by the way', 'bu arada', 'By the way, have you seen Selin?'],
        ['anyway', 'neyse, her neyse', 'Anyway, let\'s get back to the point.'],
      ]],
    ] },
    { h: 'Sonuç, zıtlık, karşılaştırma ve sıralama belirteçleri', b: [
      ['t', ['İşlev', 'Belirteçler', 'Türkçesi'], [
        ['sonuç', 'therefore, thus, hence, consequently, as a result', 'bu nedenle, böylece, sonuç olarak'],
        ['zıtlık', 'however, nevertheless, nonetheless, even so, still', 'ancak, yine de, buna rağmen'],
        ['karşılaştırma', 'on the other hand, in contrast, by comparison', 'öte yandan, buna karşılık'],
        ['benzerlik', 'similarly, likewise, in the same way', 'benzer şekilde, aynı biçimde'],
        ['sıralama', 'firstly, secondly, next, finally, last but not least', 'ilk olarak, ikinci olarak, sonra, son olarak'],
      ]],
    ] },
    { h: 'Cümlede nereye gelir, noktalama nasıl olur?', b: [
      ['p', 'Çoğu belirteç cümlenin başına gelir ve arkasından virgül alır. Bazıları cümle ortasına, virgüller arasına da girebilir. İki tam cümleyi bu belirteçlerle yalnız virgül koyarak bağlamak hatadır; nokta ya da noktalı virgül gerekir.'],
      ['e', [
        ['The test was hard; nevertheless, most students passed.', 'Sınav zordu; yine de öğrencilerin çoğu geçti.'],
        ['The test was hard. Most students, however, passed.', 'Sınav zordu. Ancak öğrencilerin çoğu geçti.'],
      ]],
    ] },
    { h: 'Bağlaçlardan farkı', b: [
      ['p', 'and, but, because ve although gibi bağlaçlar iki cümleyi dilbilgisi olarak tek cümleye bağlar. Discourse markers iki bağımsız cümle arasındaki anlam ilişkisini gösterir; cümleden çıkarılırsa cümle yine doğrudur. Bu yüzden "Although it was late, however we stayed" gibi ikisini birden kullanmak yanlıştır.'],
    ] },
    { h: 'Resmî ve gündelik karşılıklar', b: [
      ['t', ['Resmî yazı', 'Gündelik konuşma', 'Türkçesi'], [
        ['moreover, furthermore', 'besides, also, plus', 'ayrıca'],
        ['therefore, consequently', 'so', 'bu yüzden'],
        ['however, nevertheless', 'but, still', 'ama, yine de'],
        ['in conclusion, to sum up', 'anyway, so basically', 'sonuç olarak, kısacası'],
        ['regarding, with regard to', 'about, as for', 'ile ilgili olarak'],
      ]],
    ] },
  ],

  'c1-03-nominalisation': [
    { h: 'Nominalisation ne demek?', b: [
      ['p', 'Nominalisation (Amerikan yazımıyla nominalization), bir eylemi ya da niteliği isim olarak söylemektir: "they decided" yerine "their decision", "it is important" yerine "its importance". Türkçede "isimleştirme" ya da "adlaştırma" denir.'],
    ] },
    { h: 'Nominalisation ne zaman kullanılır?', b: [
      ['t', ['Amaç', 'Fiille', 'İsimleştirerek'], [
        ['Yapanı öne çıkarmamak', 'We analysed the data and found two errors.', 'Analysis of the data revealed two errors.'],
        ['Önceki cümleyi tek kelimeyle özetlemek', 'Prices rose sharply. People were worried because prices rose.', 'Prices rose sharply. This rise caused concern.'],
        ['Bilgiyi sıkıştırmak', 'Because the company expanded quickly, it had problems.', 'The company\'s rapid expansion caused problems.'],
        ['Resmî ton', 'Please tell us when you arrive.', 'Please inform us of your arrival.'],
      ]],
    ] },
    { h: 'Fiilden isme: adım adım dönüştürme', b: [
      ['p', 'Dönüştürürken üç şey değişir: fiil isim olur, zarf sıfata döner, özne iyelik ya da of\'lu yapıya geçer.'],
      ['t', ['Fiilli cümle', 'İsimleştirilmiş'], [
        ['The economy grew slowly.', 'the slow growth of the economy'],
        ['The minister resigned suddenly.', 'the minister\'s sudden resignation'],
        ['Demand fell significantly.', 'a significant fall in demand'],
        ['They failed to respond.', 'their failure to respond'],
      ]],
    ] },
    { h: 'Sık kullanılan fiil ve isim çiftleri', b: [
      ['t', ['Fiil / sıfat', 'İsim', 'Türkçesi'], [
        ['analyse', 'analysis', 'analiz, çözümleme'],
        ['assume', 'assumption', 'varsayım'],
        ['conclude', 'conclusion', 'sonuç'],
        ['grow', 'growth', 'büyüme'],
        ['lose', 'loss', 'kayıp'],
        ['respond', 'response', 'yanıt'],
        ['succeed', 'success', 'başarı'],
        ['choose', 'choice', 'seçim'],
        ['significant', 'significance', 'önem'],
        ['different', 'difference', 'fark'],
        ['likely', 'likelihood', 'olasılık'],
      ]],
      ['p', 'Bazı kelimeler ek almadan isim olur: increase, decrease, rise, fall, change, demand, need. increase ve decrease\'te vurgu yer değiştirir: fiilde ikinci hecede, isimde birinci hecededir.'],
    ] },
    { h: 'Fazlası zarar: ne zaman kaçınmalı?', b: [
      ['p', 'Her fiili isme çevirmek cümleyi ağırlaştırır ve kimin ne yaptığını gizler. "The implementation of the reduction of costs was the responsibility of the team" yerine "The team was responsible for reducing costs" daha açıktır. İş yazışmalarında ve konuşmada fiilli cümle tercih edilir; isimleştirme akademik yazıda, raporlarda ve resmî metinlerde yerindedir.'],
    ] },
  ],
};
