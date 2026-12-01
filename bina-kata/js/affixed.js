// Bina Kata's second word list: Malay words as they're written, affixed forms among them
// (pengalaman, kebersihan, memerlukan, berjalan…), so the game knows real affixed words without
// building any by rule. From malaytextr's `malayrootwords` (its "Col Word" column), a–z words of
// 3 to 12 letters, without forms ending in a clitic (-nya, -ku, -mu, -lah, -kah, -tah).
// 3953 words.
//
// Source: malaytextr, https://github.com/zahiernasrudin/malaytextr (data/malayrootwords.rda)
//
// MIT License
//
// Copyright (c) 2021 Zahier Nasrudin
//
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software
// and associated documentation files (the "Software"), to deal in the Software without
// restriction, including without limitation the rights to use, copy, modify, merge, publish,
// distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
// Software is furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all copies or
// substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING
// BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
// NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
export const AFFIXED = `
abdikasi abilah ablasi absolusi abstraksi acapkali acuman adalah adaptasi adegan adhesi adicita
adikudrati adipati adjudikasi administrasi adopsi adpertensi aduhai advertensi aerobiologi
afiliasi afiniti agamani agensi agitasi agresi agrologi agronomi agrostologi aidilfitri ajakan
ajengan ajnabi ajukan ajutan akademi akauntan akikah aklamasi aklimasi akomodasi akreditasi
aksesori aktinoterapi aktiviti aktuari akujanji akulturasi alahai alaihi alasan alegori alergi
algologi alibi alimentari alimoni aliterasi alkali alkalimetri alkari alkimi alkoholisme alkonya
almari alokasi alongan alotropi alpeniti alpukah alquran alusmitai amangku amansari amaran
ambalan ambiguiti ambisi amnesti ampean anagogi anakan analogi anarki anatomi ancaman andaman
andapita andewi anduhan anggai anggan anggukan angkatan animasi anjakan anjiman anomali anomi
anotasi antari antibodi antidepresan antikerajaan antikuiti antimoni antipati antisipasi
antologi antonimi antropogeni antropologi antui anuiti anutan anyaman apalagi apendektomi apilan
aplikasi apogi apopleksi aposisi apresiasi april apuran arakan arakian arbitrari arbitrasi
arestasi argari arisan aristokrasi arkeografi arkeologi arkian arloji aromaterapi arombai arteri
artikulasi artileri artrologi asasi asidimetri asimilasi asonansi asosiasi aspiran aspirasi
astrobiologi astrobotani astrologi astronomi asungan asuransi atendan audiologi autarki
autobiografi autogami autografi autokrasi automasi autonomi autopsi autoritarian autoriti
auzubillah avisenian ayakan ayuhai azali babai bacokan badai badani badari bagai bagasi bahadi
bahaduri bahagi bahai bahalan bahari bahkan baiduri baitullah bajingan bakai bakawali bakeri
bakmi baksi baktan bakteriologi bakti balai baldi balian balkoni baloi baluarti balui bambungan
banci bandan banduan bangai bangan banggi bangkah bangkai bangsi bangunan banian banjaran bantai
barai barangkali barbeku bardi barongsai barusan basmi batai bateri batikan batimetri bausuku
bayangkari bearing bebanan bebang bebankan bebaskan bebatai bebayuh bebelak bebelan bebenah
bebeti bebuli bekalan belakai belakang belalai belanda belgium beliau belumpai beluran bencana
benci bendahari bendala bendalir bendalu bendang bendar bendari bendasing bendawat bendel bender
bendera benderang benderung bendir bendok bendoro bendul bendung bendungan benefisiari bengah
bengal bengang bengap bengawan benggal benggala benggali benggil benggol bengik bengis bengit
bengkah bengkak bengkal bengkalai bengkalis bengkang bengkap bengkar bengkarak bengkaras
bengkarung bengkatak bengkawan bengkawang bengkayang bengkel bengkeng bengkil bengkok bengkol
bengkong bengkongkong bengku bengkuang bengkudu bengkuk bengkunang bengkung bengoh bengot benguk
bengul benian benigna bening benitan benjol bensol bentak bentakan bentala bentan bentang
bentangur bentar bentara bentaus bentawas benteh benteng bentes bentet bentik bentil bentok
bentonit bentos bentrok bentrokan bentuk bentukan bentulu bentur benturung bentus benuang benyai
benyek benyot benyut benzena benzin benzina bepang bera berabang berabe berada beradaptasi
beradik berafiliasi beragama berahi berai beraja berak berakah beraksa beraktiviti berakya
beralkali beram berambang berambi berambung berambur beramin beramuk beran beranak berancai
beranda berandal berandang berang berangai berangan berangas berangasan beranggap berangka
berangsang berangta berangus berani beranotasi beranta berantakan berantas berantuk berapa
berapat berarakan beras berasal berasas beraso berat beratap beratkan beratur berayah berazam
berbadan berbagai berbahaya berbaik berbaju berbalas berbaling berbaloi berbanding berbangsa
berbantal berbapa berbasah berbatang berbatas berbekal berbela berbenak berbenci berbenteng
berbentrokan berbetul berbibir berbicara berbimbing berbin berbingkai berbini berbinti berbohong
berbuah berbudi berbuka berbunga berbuntut berbunuh berbunyi bercadar bercak bercampur bercat
berciciran bercinta berciri bercita bercuit berdamai berdamping berdanur berdasar berdatang
berdaun berdedikasi berdefinisi berdekat berdeklamasi berdemokrasi berdene berderai berdikari
berdikit berdimensi berdinding berdiri berdiskusi berdoa berdosa berdua berdudukan berduit
berdukung berdus berecak berecek bereda beregu berek bereke berekonomi bereksa berekskursi
beremban berembang berembas berembau beremi beremigrasi berenas berencetan berenga berengau
berenggil berengkau berengus berengut berentah berentang berentuh berenuak berenyaian bereo
berepas bererot beres beresah bereskan beret berevolusi berewok berfamili berfantasi berfatwa
berfikir bergadis bergaji bergajul bergamit berganti bergantung bergaul bergedel bergegar
bergelek bergeleng bergigit bergilir berguguran berguk berguling bergundik berguru berhadir
berhakim berhal berhala berhantar berhantuk berharap berharta berhasrat berhati berhenti
berhentikan berhiliran berhimpun berhormat berhubung berhulu beri beria beriang beriani beriba
beribadat beriberi beribu berida beridentiti berik berilium berimaginasi berimam beriman berinda
bering beringas beringin beringis berinspirasi berintensif berinternet berinti beripar berisik
berisiko beristeri berit berita beritahu beritakan berjabat berjangka berjasa berjatuh berjawab
berjawat berjelapakan berjenis berjiwa berjual berjuang berjudul berjumaat berjumbai berjumpa
berkabung berkabut berkacau berkakak berkampaian berkampung berkamu berkarakter berkarier berkas
berkasih berkasut berkat berkata berkati berkaum berkawan berkeahlian berkecukupan berkedudukan
berkehendak berkejut berkekalan berkelakuan berkeledar berkeliaran berkelium berkeluarga
berkelulusan berkemahuan berkembang berkena berkepadatan berkeparan berkerajaan berkeriapan
berkeriut berkesan berkesudahan berketuakan berketurunan berkewajipan berkiblat berkik berkil
berko berkomplot berkonsep berkubu berkucing berkucupan berkuk berkulaian berkulit berkumpul
berkurang berlain berlaki berlaku berlama berlambat berlandas berlanggar berlantaikan berlari
berlatar berlau berlauk berlawan berlebih berlempaian berlian berlik berlogo berloncat berluka
berluruhan berma bermaaf bermalam bermaruah bermat bermati bermatlamat bermenantu bermesyuarat
bermimpi berminat berminggu bermisai bermodalkan bermodelkan bermotif bermuka bermulut
bermunculan bermuncung bermuridkan bermusuh bernam bernama bernas bernasi bernasib bernegeri
bernovel berobjektif beroci beroda beroga beroi berok berokna beroleh berombong berona berondong
berondongan berong berongsang berongsong beronok berontak beronyeh berorang berorientasi berosak
berot berotan beroti berpada berpadan berpagar berpakai berpalu berpanas berpancaran berpandang
berpandu berpangku berpapasan berpasang berpatutan berpedoman berpegang berpelajaran berpelamin
berpeluk berpendakian berpendirian berperadaban berperasaan berperaturan berpergian berperibadi
berpersatuan berperut berpesan berpesawat berpiawai berpilih berpistol berpoket berprinsip
berpuas berputera berputih bersahabat bersahutan bersaing bersakit bersaksi bersalah bersama
bersambung bersambut bersamping bersangat bersanggul bersantap bersapa bersat bersatupadu
bersaudara bersayang bersebati bersebelah bersedia bersefahaman bersekatil bersekolah berselekeh
berselendang berseluar berselurus bersemangat bersempadan bersempit bersenang bersendengan
bersengaja bersenjata bersentosa berseorang bersepai bersepupu berseronok bersetia bersia
bersidaian bersifat bersih bersihkan bersil bersila bersimpan bersin bersit bersiwak berstatus
bersuami bersuka bersukacita bersukan bersumber bersurai bersusah bersut bersyair bersyarah
bertabah bertabiat bertahu bertam bertanah bertandu bertanduk bertangkap bertanya bertaruh
bertas bertatahkan bertaubat bertaut bertawar bertebaran bertelefon bertema berteman
bertempiaran bertendang bertengkaran bertentukan berteori bertepi berterbangan bertih bertilam
bertimbulan bertindak bertindih bertirai bertopeng bertuan bertuang bertuh bertuhan bertukar
bertulang bertulisan bertumbuk bertunjang beruang beruas berudu berugi berujul beruk berukir
berulan berumah berumbun berumbung berunai berungut berunsai beruntus berup berupa berurus berus
berusia berusung berwadahkan berwajah berwajaran berwajib berwang berwari berwasiat berwawasan
berzanji besaran besbol besengek besikan besikur besing beskap beskat beslah beslit bestari
bestel besteler bestir besusu besuta betagur betahak betapa betara betari betemak betika betina
beting betung betutu bezantara biaperi biarawati bibliografi bidadari biduan bigami bikini
bilberi bimasakti bingkai binjai biodegradasi biodiversiti bioekologi biogeografi biografi
biologi biometri biopsi bioteknologi biotelemetri biramani birokrasi bonglai bonsai brahmani
brakilogi briologi brokoli bupati cakerawati cambai campian canseleri capjiki catan cedokan
celagi celeguri celekati cemabai cemamai cemangi cemani cemeki cemekian cemengkian cemeti
cempenai cemperai cencawi cendekiawan cenderai cenderasari cenderasuri cengkedi cengki ceratai
cermai cerpelai christian cikori cilawagi cimcili cimpanzi cincai cincilai cindai cintamani
congki dabbatulardi dahagi dangai dedari dedikasi deduksi deepavali definisi deflasi deformasi
deklamasi deklarasi dekorasi delegasi demarkasi demobilisasi demografi demokrasi demonstrasi
demoralisasi dengan denggi dengki denotasi densiti depositori deputasi deresi derivasi
dermatologi desersi destinasi devaluasi dia diabetes diafragma diagnosa diagnosis diagnostik
diakoni diakronik diakuri dialek dialektik dialektologi dialisis dialog diam diameter diami
diamkan dian diang dianggotai dianiaya dianugerahi diapa diari diarki diasaskan diat diatkan
diawet diayah dibabakkan dibaca dibaik dibaikpulih dibaja dibalut dibanjiri dibarisi dibasahi
dibatasi dibataskan dibaurkan dibayar dibedal dibeginikan dibegitukan dibelenggui dibenar
dibengisi dibentangi diberahikan diberi diberkas diberkati dibetuli dibiakkan dibiar dibiayakan
dibimbangkan dibimbing dibintangi dibohongi dibolehkan dibolosi dibonekakan diborong dibubuh
dibuka dibuli dibumbui dibungai dibuntingkan dibunuh diburukkan dibusukkan dicabuli dicabut
dicacak dicacat dicam dicandui dicapai dicaskan dicatat dicebikkan diceburi dicemar dicemburui
dicemuh dicengkam dicereweti dicergaskan diceroboh dicintai dicita dicorakkan dicuaikan dicuba
dicucuh dicucuri didaktik didal didamparkan didampingi didandan didasarkan didatangi didatangkan
didatarkan didebitkan didereti dideretkan didih didihkan didik didikan didinginkan didis
didiskusikan didoakan didongengkan didorong didukuni dienakkan diendahkan diertikan diesel diet
dif difanakan difatwa difikir difilemkan difteria diftong digaduhkan digaji digalang digantung
digenangi digenggam digertak digeruni digilai digit digital digondolkan digredkan digulaikan
digulung digusari dihadamkan dihakimi dihakiskan dihambur dihampari dihantui diharu dihempap
dihempas diheningkan diheret dihibakan dihidu dihidupi dihikayatkan dihinggapi dihisap dihuni
dihunjam dihutankan diiktiraf diikuti diilhamkan diisyaratkan dijaja dijamah dijamak dijangkiti
dijelajah dijemba dijemput dijilat dijual dijudikan dijumpai dijunamkan dijurus dikafani
dikahwini dikaitkan dikajangi dikalahkan dikandung dikanunkan dikaparkan dikara dikasadkan
dikasihi dikata dikau dikaulkan dikawal dikawatkan dikebas dikecohkan dikecupi dikedaikan
dikejapkan dikejar dikejut dikekal dikeluari dikemaskini dikenakan dikenalpasti dikenang
dikencangkan dikendurikan dikepalai dikerasi dikerubungi dikerumuni dikerumunkan dikhidmati
dikhutbahkan dikilang dikir dikirikan dikit dikopek dikotomi dikotorkan dikoyak diksa diktator
dikuak dikuasakan dikuiskan dikukuhi dikumuhkan dikursus dil dila dilagakkan dilagukan dilah
dilahirkan dilam dilanggar dilangkah dilapik dilapisi dilautkan dilawan dilayan dilayur diledak
dilekat dilema dilencongkan dilengkungi dilentur dilepasi dilihat dilimpahi dilingkari
dilingkarkan dilingkungi dilingkupi diliputi dilitupi dilonggari dilorongkan dilubangi
dilubangkan dilucuti diludah dilukai dilunturkan dim dimadu dimahkotakan dimahukan dimakamkan
dimakan dimarah dimarakkan dimasuki dimatangkan dimengerti dimensi dimerahi diminati dimiringkan
dimiti dimuat dimudahkan dinaik dinaiktaraf dinamik dinamika dinamit dinamo dinanti dinar dinas
dinasihati dinaskan dinasti dinaungi dinda dinding ding dingin dinginbeku dingkis dingkit dini
dinihari dinobatkan dinodai dinomborkan dinosaur dioksida dioksin dioperasi dipacu dipadakan
dipadankan dipadatkan dipagar dipajak dipakai dipaksa dipan dipanaskan dipandang dipanjat
dipantangkan dipantaskan dipantau dipantunkan dipapar dipasung dipati dipatuk dipecat dipecut
dipegang dipencilkan dipentingkan diperakukan diperanakkan diperbadan diperbini diperbudak
dipercikkan diperdaya diperisteri diperkasa diperkejikan diperlukan dipermadukan dipersama
dipertamakan dipesan dipesonakan dipetik dipikul dipimpin dipinggiri dipinjam dipinta diploma
diplomasi diplomat diplomatik diposkan dipulas dipunyai dipusakai dipusakakan diputerakan
diputihkan diraba dirahmati dirajah dirampas dirancang dirasuki diratakan dirawat dirayakan
direbahkan direbak direbut diregang direjam direksi direktori direlai direnang dirgahayu dirham
diri dirigen dirikan dirimbunkan dirindu diringgiti diris dirisaukan dirugikan dirujuk
dirukunkan diruncing diruntuh diruntun dirunuti dirupakan dirus dirusuhkan disah disakarida
disalah disalibkan disayang diseka diseksi diselalukan diselaput disemayamkan disember disentap
disenteri disepadu diserasikan disertasi diserumahkan diserupakan disfasia disfemisme disfonia
disfungsi disgrafia disharmoni disiang disimbolkan disimilasi disinfeksi disinfektan disinflasi
disinggahi disiplin disipliner disiplinkan disisip diskaun disket disko diskonto diskotek
diskriminasi diskripkan diskus diskusi dislalia disopia disorientasi dispareunia dispensari
dispensasi dispepsia disprosium distaksia distingtif distosia distribusi distrik disulfida
disungutkan disuria disusut disyaki ditajamkan ditakhtakan ditakluk ditambat ditanggapi
ditangkis ditawar diteduhi ditempel ditenggelami ditentang ditikam ditimbun ditindan dititahkan
dito ditumangkan ditumbuhi ditunggang diupahi diuresis diuretik diurnal dius diusap diversiti
dividen divisi divisyen diwangsa diyakini doktoran dokumentari dokumentasi dominasi domplangan
dramatari dramatisasi dramaturgi dropsi dua dungari duniawi duplikasi durian dwifungsi dwisisi
edafologi efendi egalitarian ekafungsi ekapaksi ekografi ekologi ekonometri ekonomi eksisi
eksistensi ekskavasi ekskursi eksogami ekspedisi eksploitasi eksplorasi eksposisi ekspresi
ekstasi ekstradisi ekstrapolasi ekuiti emansipasi embriogeni embriologi embriotomi embuai
emigrasi empat empati emulsi emunggai enam enggokan engkerurai engkunai enjelai enologi
enterostomi enterotomi entiti entomofili entomologi enzimologi epidemiologi epigoni epigrafi
epilepsi episiotomi epistemologi ereksi esensi eskatologi etimologi etiologi etnobotani etnogeni
etnografi etnologi etologi eufoni eulogi evolusi faktografi fakulti famili fantasi farmakologi
farmasi faundri februari federasi feloni fenologi fermentasi fikologi filantropi filateli
filogeni filologi firdausi fisiognomi fisiologi fisioterapi fitoekologi fitogeografi
fitopatologi fleksi fleksibiliti fonografi fonologi formaliti formasi formulasi generasi
halimunan hanya ini jalan januari jerman julai jumlah jun kanan kawasan keabadian keabstrakan
keadaan keadilan keagamaan keagungan keahlian keaiban keajaiban keakraban keaktifan keakuran
kealiman kealpaan keamanan keampuhan keanehan keanggotaan keanggunan keangkuhan keanjalan
keantikan kearifan keasidan keaslian keasyikan keayuan keazaban keazaman kebaculan kebagusan
kebahagiaan kebahasaan kebaikan kebajikan kebakaran kebakhilan kebaktian kebalighan kebalikan
kebalkan keban kebangatan kebanggaan kebangsaan kebanjiran kebanyakan kebapaan kebaratan
kebatasan kebatinan kebayan kebebasan kebenaran kebenci kebencian kebendaan kebengisan
kebeningan kebenuaan keberahian keberanian keberatan keberertian keberkatan keberkesanan
kebersihan kebetulan kebiadaban kebiaran kebiasaan kebidanan kebijakan kebimbangan kebinasaan
kebinatangan kebingitan kebingungan kebirahan kebisaan kebisingan kebisuan kebodohan kebogelan
kebohongan kebolehan kebombaan kebongkakan keborosan kebosanan kebotakan kebuasan kebuayaan
kebudayaan kebumikan kebuntuan keburukan kebusukan kebutaan kebutuhan kecabaian kecacatan
kecaman kecanduan kecanggihan kecanggungan kecantikan kecapaian kecapan kecapikan kecederaan
kecekalan kecekapan kecelakaan kecelaruan kecemasan kecerahan kecerdasan kecerdikan kecergasan
keceriaan kecermatan kecerunan kecetekan kecewakan keciciran kecilan kecilkan kecindan kecocokan
kecondongan kecuaian kecualian kecukupan kecurangan kecurigaan kecutkan kedaerahan kedah
kedahagaan kedahsyatan kedaian kedaifan kedamaian kedangkalan kedapuran kedaraan kedatangan
kedaulatan kedayan kedegilan kedengaran kedengkian kedermawanan kedesaan kedewasaan kediaman
kedinamikan kedinginan kedipan kedoktoran kedongkolan kedudukan kedukaan keduniaan kedurjanaan
kedutaan kedutan keegoan keelokan keemasan keenakan keengganan keeratan keesaan keesokan
kefahaman kefanatikan kefasihan kegadisan kegagahan kegagalan keganasan keganjilan kegatalan
kegawatan kegelapan kegelian kegelisahan kegelojohan kegemaran kegembiraan kegemilangan
kegemparan kegemukan kegenitan kegentingan kegeraman kegeringan kegetiran keghaiban keghairahan
kegiatan kegigihan kegilaan kegirangan kegopohan kegugupan keguguran kegundahan kegusaran
kehadiran kehairanan kehaiwanan kehakiman kehalusan kehamilan kehamisan kehampaan kehancingan
kehangatan kehangitan kehangusan kehanyiran keharmonian keharusan kehausan kehebatan kehebohan
keheningan kehibaan kehidupan kehilangan kehinaan kehingaran kehoranan kehujanan kehukuman
kehutanan keibuan keibubapaan keikhlasan keikliman keikraban keilmuan keimaman keimanan
keindahan keinderaan keinginan keingkaran keinsafan keinsanan keintiman keislaman keistimewaan
keizinan kejaguhan kejahatan kejahilan kejaksaan kejalangan kejan kejanggalan kejantanan kejapan
kejaran kejarkan kejasmanian kejatian kejayaan kejelasan kejelikan kejelitaan kejemawaan
kejemuan kejenakaan kejengkelan kejenuhan kejerihan kejernihan kejijikan kejiranan kejituan
kejiwaan kejohanan kejuaraan kejujuran kejuruan kejuruteraan kekaburan kekacakan kekafiran
kekaguman kekaisaran kekal kekalahan kekalkan kekalutan kekananan kekandasan kekangan kekaraman
kekariban kekarutan kekasaran kekayaan kekebalan kekecewaan kekecohan kekecutan kekejaman
kekejangan kekejian kekejutan kekekalan kekelaman kekeliruan kekeluargaan kekencangan kekenduran
kekenyalan kekenyangan kekerapan kekerdilan kekeringan kekeruhan kekhilafan kekhuatiran
kekhusyukkan kekitaan kekolotan kekontangan kekosongan kekotaan kekuasaan kekuatan kekudusan
kekukuhan kekunoan kekurangan kekurusan kekusaman kekusutan kelabangan kelabuan keladan
kelahiran kelainan kelajuan kelakian kelakuan kelalaian kelaluan kelamaan kelambatan kelampauan
kelancangan kelangkahan kelangsungan kelantan kelantangan kelapan kelaparan kelapukan kelaran
kelasakan kelaskan kelatahan kelayakan kelazatan kelaziman keldai kelebaran kelebatan kelegaan
kelekaan kelekan kelelakian kelemahan kelemasan kelembaman kelembapan kelembikan kelembutan
kelempayan kelenaan kelengahan kelengkapan kelenguhan kelenyapan kelesuan keletihan kelewatan
keliaran keliatan kelicikan kelicinan kelihatan kelikatan kelincahan kelindan kelipan kelipkan
kelirukan kelodan kelolaan kelompokan kelonggaran keluan keluar keluaran keluarga keluarkan
keluasan kelucahan kelucuan keluhan keluhuran kelukaan kelumpuhan kelunakan kelunturan kelurusan
kelusuhan kemaafan kemahiran kemahkotaan kemahuan kemajuan kemakmuran kemalangan kemalaran
kemalasan kemaluan kemampuan keman kemanakan kemancungan kemandulan kemangkatan kemantan
kemantapan kemanusiaan kemapanan kemaraan kemasan kemasinan kemaskan kemaslahatan kemasukan
kemasyhuran kematangan kematian kembali kembalikan kemban kembangan kembangkan kembaran kemburan
kemegahan kemelaratan kemelayuan kemelesetan kemenangan kemengkalan kementerian kemenyan
kemeracauan kemeradangan kemerdekaan kemerduan kemeriahan kemerosotan kemesraan kemestian
kemewahan kemiskinan kemodenan kempaan kempen kempiskan kempunan kemuafakatan kemualan kemudahan
kemudaratan kemudian kemudiankan kemudikan kemuflisan kemujaraban kemujuran kemuliaan
kemunafikan kemunculan kemunduran kemungkaran kemungkinan kemuraman kemurkaan kemurnian
kemurungan kemusnahan kemustahilan kemustajaban kemusykilan kemusyrikan kemutan kenabian
kenahasan kenaifan kenaikan kenajisan kenakalan kenalan kenalkan kenamaan kenampakan kenan
kenangan kenapa kenari kencing kendalian kendalikan kenderaan kendurkan kenegaraan kenegerian
kenekatan kenerakaan kenerian kenestapaan keneutralan kengerian kengiluan kenikmatan kentalan
kenyamanan kenyaringan kenyataan kenyitan kenyutan keobjektifan keolahragaan keonaran kepada
kepagian kepahitan kepahlawanan kepakaran kepalan kepalsuan kepanasan kepandaian kepangan
kepangkatan kepanjangan kepantasan kepapaan kepartian kepasifan kepasrahan kepastian kepatuhan
kepayahan kepedasan kepedihan kepekaan kepekatan kepelbagaian kepelikan kepenatan kepencilan
kependekan kependidikan kependudukan kepenggunaan kepeningan kepenjaraan kepentingan keperawanan
kepercayaan kepergian keperibadian keperihan keperitan keperkasaan keperluan kepermaian
keperwiraan kepesatan kepetahan kepetangan kepiawaian kepiluan kepincangan kepingan kepintaran
kepitan kepolisan kepolitikan kepopularan keprihatinan kepuasan kepucatan kepudaran kepuitisan
kepulan kepulangan kepulauan kepundan kepungan kepunyaan kepupusan kepustakaan keputeraan
keputusan kerabunan keracunan keradangan keradikalan keragaman keraguan kerahan kerahiman
kerahkan kerahsiaan keraian kerajaan kerajinan kerakusan kerakyatan keramahan keramaian keran
kerana kerangan keranjingan kerapian kerapuhan kerasaan kerasan keraskan kerasukan kerasulan
keratan kerdan kerdipan kerdipkan kerecokan keredaan keredhaan keredupan kerehatan kerelaan
kerelatifan kerelevanan keremajaan keremehan kerenan keresahan keresidenan kereta keretakan
keretan kerewelan keriaan kerian keriangan keributan kericuan kerikan kerinan keringanan
keringatan keringkan kerisikan keriuhan kerjakan kerlingan kerlipan kerman kerohanian
keroncongan kerongakan keropok kerosakan keroyalan keroyokan keruan kerubian kerugian keruhkan
kerukunan kerumitan kerumunan keruncingan kerungkuhan kerunsingan kerusi kerutan kerutkan
keruwatan kesabaran kesahajaan kesahihan kesakitan kesaksamaan kesaksian kesalahan kesalan
kesalkan kesamaan kesampingkan kesan kesanakan kesangatan kesanggupan kesangsian kesarjanaan
kesatkan kesayangan kesayuan kesebalan kesebatian kesebelasan keseberangan kesedakan kesedaran
kesedihan kesefahaman keseganan kesegaran keselapan keselarasan keselesaan keseluruhan kesemanan
kesembilan kesempatan kesempurnaan kesenangan kesendalan kesenduan kesengajaan kesenggangan
kesengitan kesengsaraan kesenian kesenimanan kesentosaan keseorangan kesepian keserakahan
keserasian keseriusan keserongan keseronokan kesesakan kesesatan kesetaraan kesetiaan kesian
kesiangan kesibukan kesihatan kesilapan kesilauan kesimbukan kesinan kesisiran kesmaran
kesombongan kesopanan kesosialan kespontanan kestabilan kesuburan kesucian kesudahan kesudian
kesukanan kesukaran kesulitan kesultanan kesungguhan kesuntukan kesunyian kesuraman kesusahan
kesusilaan kesyukuran kesyumulan ketaatan ketabahan ketaban ketabiban ketahuan ketajaman
ketakburan ketakdiran ketakjuban ketakutan ketakwaan ketamadunan ketamakan ketampanan ketan
ketandusan ketangkasan ketatkan ketawakan keteduhan ketegapan ketegaran ketegasan keteguhan
ketekunan ketekuran ketelanjuran ketelitian keteloran ketelusan ketempangan ketempuhan ketemukan
ketenangan ketengahkan ketengan ketenteraan ketenteraman ketentuan ketepikan ketepuan
keterbalikan keterharuan keterlaluan ketertiban ketewasan ketiadaan ketibaan ketiduran ketika
ketikan ketimuran ketinggalan ketinggian ketokohan ketoksikan ketololan ketua ketuban ketuhanan
ketukan ketulahan ketulan ketulenan ketulusan ketumbukan ketumpatan ketumpulan keulungan
keunggulan keunikan keuntungan keupayaan keusahawanan keusangan keutamaan keutuhan keuzuran
kewajaran kewajipan kewangan kewanitaan kewarasan kewargaan kewartawanan kewaspadaan kewibawaan
kewujudan keyakinan keyatiman kezaliman kinabatangan kiriman langkah lapan leftenan lelaki lima
mac masalah matahari mei memahami memahamkan memainkan memandangkan memang memastikan memasuki
mematikan membadai membahagi membenci memenangi memerlukan memikir memikiri memikirkan memiliki
memimpin memohon mempelajari memperadik memperakui memperakukan memperalat memperapat
memperasakan memperbadan memperbini memperbudak mempercekap memperdaya memperhumai memperisteri
memperkakas memperkasa memperkawan memperkebuni memperladang memperlaki memperli memperlunak
memperoleh mempersama mempersuami mempertebar memperturun memudahkan memulakan menadah menaiki
menakutkan menang menangis menarik mendahagi mendimensi mendominasi menelefon menengah menentang
menerima menerusi meneruskan menewaskan mengabah mengabjadkan mengabsahkan mengabu mengabui
mengabutkan mengaci mengacuhkan mengacung mengada mengadap mengadaptasi mengagakan mengagetkan
mengagumkan mengah mengahwini mengair mengairi mengajaibkan mengajangi mengakali mengakrabkan
mengaku mengakui mengakuri mengalir mengalutkan mengamankan mengampai mengampaikan mengampu
mengampuhkan mengamuk mengamuskan menganan mengancamkan mengancing mengandang mengandar
mengandaskan menganduh mengandung menganehkan menganga menganggotai mengangka mengangkang
menganiaya menganotasi mengansur mengantara mengantuk mengapa mengapalkan mengapit mengapur
mengaram mengarang mengarat mengarcakan mengaribi mengaribkan mengarifkan mengartukan mengarut
mengarwahkan mengasa mengasadkan mengasak mengasam mengasap mengasarkan mengasaskan mengasid
mengasih mengasihani mengasyikkan mengata mengatap mengataskan mengaulkan mengawal mengawamkan
mengawan mengawatkan mengawet mengazab mengazabkan mengebas mengebut mengecam mengecek
mengecewakan mengecoh mengecup mengedaikan mengedar mengedari mengedarkan mengedipkan mengedut
mengejam mengejang mengejapkan mengejar mengeji mengejut mengejutkan mengekal mengekang
mengeksport mengelabui mengelamkan mengelapkan mengelati mengelikkan mengelokkan mengeluar
mengelubungi mengeluh mengelukan mengelupas mengemasi mengemaskini mengembari mengembun
mengembung mengembuni mengempukkan mengena mengenai mengenakkan mengenal mengenang mengencang
mengencingi mengendahkan mengenepikan mengentalkan mengentutkan mengenyahkan mengenyitkan
mengepala mengepalkan mengepukkan mengepulkan mengeram mengerami mengeramkan mengerang mengerapi
mengerapkan mengerasi mengeratkan mengerikan mengeringi mengeriting mengerjai mengerti
mengertikan mengerubungi mengerubuti mengerudungi mengerukkan mengerumuni mengerutungi mengesah
mengesakan mengesankan mengesokkan mengesotkan mengesyak mengesyorkan mengetam mengetap
mengetawai mengeteng mengetuakan mengetulkan mengewap menggaduh menggaji menggalang menggamit
mengganjak mengganjil menggantung menggaram menggatalkan menggayutkan menggelakkan menggelarkan
menggeli menggelisah menggelora menggelung menggema menggembala menggemukkan menggenang
menggenapi menggenggam menggeram menggerbang menggertak menggerunkan menggeser menggetar
mengghaibkan menggigil menggilai menggiling menggiurkan menggolkan menggoyahkan menggredkan
menggugupkan menggula menggulai menggulung menggusari menghabakan menghablur menghadamkan
menghadiahi menghakimi menghakimkan menghakis menghakkan menghalang menghambur menghamilkan
menghampari menghantu mengharu mengharum menghauskan menghelah menghemat menghempap menghempas
menghendaki menghendap menghenyak mengheret menghibakan menghidap menghidu menghidupi menghikmat
menghilir menghingari menghinggapi menghisap menghitungi menghonarkan menghulu menghuni
menghunjam menghunus menghutan mengiakan mengialkan mengiasi mengiblatkan mengidah mengidung
mengijabkan mengiktiraf mengilangkan mengilham mengimami mengimankan mengimbal mengimbas
mengimbuh menginjakkan menginsafi menginsafkan mengirai mengiramakan mengiri mengirimi
mengisbatkan mengisutkan mengitar mengiyakan mengkafani mengkal mengkanunkan mengkaparkan
mengkarung mengkelan mengkhasiati mengkhidmati mengkis mengkuang mengkudu mengkufurkan mengobor
mengocakkan mengolekkan mengoles mengomakan mengomel mengomong mengonarkan mengongkongi mengonon
mengopek mengoperasi mengotori mengoyak mengqada menguak menguasakan mengubah mengubur
mengucupkan mengudarakan mengudung menguduskan menguis menguit mengujarkan mengukuhi mengulit
mengumuhkan menguncup mengunyahkan mengupahi mengupayakan menguras mengurus mengusai mengusap
mengusut mengutuhkan mengutuki menguzurkan menikmati meninggal meninggalkan meningkat mentah
menteri menunggu menunjukkan menutup menyaksikan menyebabkan menyedut menyelinap menyerang
menyertai menyumbang merchang merdeka mereka meyakini minuman naturalisasi negeri november ogos
oktober operandi operasi pagi pasukan pecahan pecahkan pecutan pedamaran pedoman peduli
pedulikan pejamkan pekan pekatkan pekikan pekojan pelajar pelajari pelan pelangi pelawaan
pelawan pelayan pelayaran pelbagai pelebuan pelembungan pelembutan pelepah pelesiran peletakan
peliberalan peliharaan peliharakan pelimban pelonggaran peluang peluasan pelukan pelumuran
peluncuran pelunturan pelupusan peluputan pemadaman pemain pemajuan pemalsuan pemandu
pemanggangan pemangkuan pemansuhan pemantapan pemarkahan pemartaban pemasangan pemasukan
pemasyhuran pematuhan pemautan pembahagi pembalakan pembalikan pembenci pembengkokan
pembentrokan pembentukan pemberahi pemberani pemecatan pemelajaran pemendakan pementasan
pemergian pemeriksaan pemesan pemesinan pemeteraian pemikir pemikiran pemilihan peminat
pemindahan pemodelan pemodenan pemotoran pempan pempopularan pemuafakatan pemuasan pemujaan
pemulauan pemulihan pemunahan pemusnahan pemutihan penaakulan penabalan penabur penafian
penajakan penakan penalti penamat penambakan penampan penampilan penangasan penantian penarafan
penataan penawar pencabar pencabulan pencahayaan pencalonan pencari pencatat pencaus pencederaan
pencedokan pencemaran pencen pencerahan pencergasan pencernaan penceroboh pencerut pencinta
pencolam pencong pencopetan pencuk penculik pendaftar pendaga pendahagi pendahuluan pendakian
pendakwa pendalangan pendam pendamai pendaman pendamkan pendap pendapa pendapat pendar pendarah
pendaulat pendawa pendayang pendebungaan pendek pendekar pendekatan pendekkan pendeklamasi
pendengar penderas penderhaka pendermaan pendeta pendewaan pendewasaan pendiangan pendiat
pendiayah pendidihan pendidikan pendikit pendinding pendingin pendipun pendiri pendobrakan
pendongkok pendua penduaan penduduk pendudukan penduk pendulangan pendupaan pendurjanaan
pendustaan penegakan peneguhan penelitian penemuan penenang penentuan penerapan penerbangan
penerima penerimaan penerokaan penes penetap pengabadian pengabai pengabdian pengabulan
pengacaraan pengadangan pengadaptasi pengadilan pengairan pengajaran pengakaran pengaktifan
pengalaman pengaman pengamatan pengampun penganan penganggur penganiaya penganjur pengantar
pengantara pengantin penganut pengap pengapit pengapuh pengapuran pengarangan pengaruh pengasian
pengasidan pengasih pengasingan pengat pengauditan pengawal pengawas pengawetan pengawinan
pengebom pengebumian pengecam pengecapan pengecatan pengecoh pengecualian pengecutan pengedar
pengedaran pengejut pengekalan pengeksport pengelakan pengelaman pengelamunan pengelap
pengelasan pengembalian pengembar pengembaraan pengemukaan pengemulsi pengenaan pengencingan
pengendali pengenduran pengeng pengepam pengepos pengeraman pengerat pengerawan pengerek
pengerih pengeringan pengerjaan pengertian pengerukan pengerusi pengerusikan pengesah pengesanan
pengestu penget pengetahuan pengetaman pengetus pengetut pengewapan pengga penggah penggajian
penggal penggalan penggaraman penggawa penggehi penggelapan penggempur penggemukan penggerudian
penggoreng penggredan penggubalan penghabisan penghadam penghakiman penghamilan penghapus
pengharaman penghargaan penghasil penghayat penghebah penghidap penghidup penghijrah
penghilangan penghindaran penghormat penghulu penghuni pengiklanan pengilar pengimejan
pengimportan penginapan pengingkaran pengintaian pengirit pengislaman pengizinan pengkar
pengkhususan pengki pengkilai pengkis pengklonan pengklorinan pengkodan penglibatan penglihat
penglipur pengoksidaan pengontangan pengorak pengorbanan pengorekan pengosongan pengsan
penguasaan penguatan pengudaraan pengukuhan pengulun pengumpul pengumuman penguncupan
pengunduran pengurangan pengurasan pengusaha pengusulan pengutamaan pengutaraan peni peniaga
peniaram peniau penilaian pening peningkan penirusan penisilin peniti penjabaran penjadualan
penjalaan penjaliran penjan penjangkauan penjara penjaraan penjarakan penjatian penjelajahan
penjelasan penjenamaan penjenisan penjilidan penjimatan penjiwaan penjong penjual penjudian
penjul penjumlahan penjuru penobatan penomboran penonton penormalan pensejarahan pensel pensi
penstabil penswastaan pentagon pentakrif pentakwil pental pentan pentang pentar pentas pentaskan
pentauliahan pentil penting pentopan pentung penubal penubuhan penuh penuhkan penujuh penularan
penundaan penundukan penunggang penungguan penyair penyamaan penyamakan penyangak penyap
penyaruan penyegan penyek penyelesaian penyerang penyerobotan penyertaan penyet penyingkiran
penyisihan penyitaan penyokong penyu penyuaraan penyuburan penyucian penyudah penyum penyunting
penzahiran penzinaan penzonan peperangan peperiksaan perabungan peracunan peragaan peragakan
peragawan perahan perairan peraman peran peranan perangan perasaan perasaian perasan perasmian
perawan perayaan perbagai perban perbankan percaya percayakan percikan perdana peremajaan
perempuan perencanaan perenggan perhilitan perian perigi perincian peringanan peringgitan
peringkat perintah perintahkan perisian perkara perkosaan perlahan perlahankan perlembagaan
perlengkapan perlian perlis perlombongan perlucutan perlukan perlumpuran permaafan permaduan
permasalahan permasan permintaan pernah peroman perongkosan perparitan perpeluhan perpisahan
persahabatan persahajaan persajakan persalahkan persamaan persampahan persatean persaudaraan
persawahan persebagaian persefahaman persejarahan persekutuan persekutukan perselisihan
persemadian persemayaman persempadan persendian persenjataan perseorangan persetaraan
perseteruan persetiaan persetubuhan persetujuan persidangan persijilan persilakan persilatan
persinggahan persoalkan persuakan persundalan pertabalan pertahan pertama pertanian pertanyaan
pertapaan pertaruhkan pertarungkan pertautan pertautkan perteguhkan pertelagahan pertembungan
pertempuran pertemuan pertemukan pertengahan pertengkaran pertikaian pertinjuan pertolehan
pertontonkan pertubuhan pertuduhan pertukangan pertunjukan peruan peruasan perumahkan perumian
peruncitan peruntukan peruntungan perusahaan perwakilan perwalian perwatakan perwatasan pesan
pesatkan peseban pesemendan pesongkan petaling petan petarangan petiban petikan petilan petopan
pewarnaan pewartaan pewasapan pewujudan pinggang posisi prestasi rahman ramuan restoran ringan
sabah sabri salman sampai sandakan sarawak satu saudari sebab sebagai sebatian sebentar sedang
sedangkan seerti sefahaman segera segmen sekedudukan sekolah sekretariat sektor selangor selesai
semalaman semangat sembilan sementara senang sendiri senyap sepakan sepanyol sepencapai
sependakap sepengairan seperti september sepuluh serang serangan setakat setinggi situasi sultan
syaitan taman tangan tegayong tekstil telefon televisyen temerloh tempat tempoh tenaga tenang
tentera tera teraan terabadi teracak terada teradang terajam terajang teraju terajui terak
terakan terakup teral terala teraling teran teranas terancang terang terangan terangi terangkan
terangkik terantai terap terapai terapan terapi terapkan teras terasi terasul teratai teratak
teratu terau terawang terayap terazo terbaca terbaik terbak terbalikkan terban terbang
terbangkan terbaru terbawa terbeban terbela terbelakang terbelangah terbeli terbengkalai
terbersih terbiar terbiasa terbis terbit terbitan terbitkan terbuka terbukti terbul terbunuh
terbus terbut tercapai tercatat tercinta terdiri teremal terembesi terenang terendak terengganu
terentang teres terfikir tergamak tergelek tergenggam tergoda terhadap terhairan terhalang
terhantar terharap terharu terhasrat terhenti terhibur terhormat teri teriak teriakkan teriang
teriba terigu terik teriko terilin terima terimapakai terimba teringkit teripang terista teriti
teritik teritip terjah terjahan terjal terjang terjemah terjemahan terjemahkan terjual terjumpa
terjun terjunan terka terkabul terkalahkan terkam terkaman terkanan terkap terkata terkebawah
terkejut terkembari terkemudian terkemuka terkena terkepung terkerlap terkiri terkubu terkul
terkup terlak terlaksana terlalu terlanjurkan terlari terlintang terluah terluka terma termakbul
termasuk termesti termilik termimpi terminal terminum termiskin termograf termometer
termoplastik termos termostat ternak ternakan ternama ternanti ternilai terobos terok teroka
terokai teromasa teromba teromol terompah terongko teronok teropong terowong terpa terpaan
terpada terpakai terpaksa terpal terpandang terpapar terpas terpedaya terpegang terpelajar
terpelanting terpeluk terpenting terperi terperongo terpersil terpinta terpuji tersakat tersalah
tersampai tersampuk tersapa tersayang tersebut tersedia tersengal tersenyum terserandung
tersilau tersindir tersisip tertabur tertahan tertawakan tertiari tertib tertidur tertinggi
tertipu tertunggang teruah terubat terubin terubuk terubul terubung teruji teruk terum terumbu
terumbuh teruna terung teruntum terup terus terusan terusi teruskan terutup terwelu tiga
tindakan tinggi tujuh universiti wanita widuri yahudi yayasan zanggi zoologi
`;
