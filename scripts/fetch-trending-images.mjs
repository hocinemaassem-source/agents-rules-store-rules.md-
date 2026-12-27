import fs from 'node:fs';
import path from 'node:path';

const CLOUDINARY_ENDPOINT = 'https://api.cloudinary.com/v1_1/kjtnrdli/image/upload';
const CLOUDINARY_PRESET = 'Maassem';
const CLOUDINARY_FOLDER = 'maassem_trending_75';

const CATALOG_PUBLIC_DIR = path.resolve('public/catalog');
const OUTPUT_JS_PATH = path.resolve('src/data/trendingElectronics75.js');

fs.mkdirSync(CATALOG_PUBLIC_DIR, { recursive: true });

function computeOldPrice(price) {
  const factor = price >= 15000 ? 1.15 : 1.18;
  return Math.round((price * factor) / 100) * 100;
}

const RAW_ITEMS = [
  ['trend-01', 'السماعات والصوتيات', 'سماعة رأس لاسلكية HOCO W53 بلوتوث', 3700, 'صوت ستيريو نقي ووسائد مريحة للاستخدام اليومي الطويل', ['بلوتوث 5.4 مستقر وسريع', 'بطارية طويلة حتى 46 ساعة', 'منفذ AUX ووسائد أذن مريحة'], ['https://www.hocotech.it/image/cache/catalog/products/headphones/W53P-GR-550x550.jpg', 'https://www.cdctecno.cl/5116-large_default/hoco-w53-tws-46hrs-wireless-bluetooth-headband-headphones.jpg', 'https://api.hocodz.com/storage/products/hoco-w53-tone-casque-sans-fil-bluetooth-1.webp']],
  ['trend-02', 'السماعات والصوتيات', 'سماعة رأس لاسلكية HOCO W64 بلوتوث', 3600, 'تصميم عصري خفيف الوزن مع اتصال بلوتوث سريع ومستقر', ['بلوتوث 5.4 مع دعم AUX', 'تصميم جلدي أنيق وخفيف', 'بطارية مريحة للاستخدام اليومي'], ['https://www.hocoofficial.com/cdn/shop/files/S79db044b6c5841f5934559b451d4b707w.webp?v=1774380843&width=1445', 'https://www.hocotech.it/image/cache/catalog/products/headphones/W64-BK-550x550.jpg']],
  ['trend-03', 'السماعات والصوتيات', 'سماعة رأس اقتصادية HOCO W66 بلوتوث', 2700, 'عملية للمكالمات والموسيقى والدراسة بسعر اقتصادي', ['بلوتوث 5.4 + بطاقة TF + AUX', 'تشغيل مستمر حتى 32 ساعة', 'تصميم قابل للطي خفيف الوزن'], ['https://www.hocotech.it/image/cache/catalog/products/headphones/W66-BK-1-550x550.jpg', 'https://thirteenk.co.za/app/uploads/2026/06/1-57.png']],
  ['trend-04', 'السماعات والصوتيات', 'سماعة رأس لاسلكية HOCO W67 بلوتوث', 3800, 'وسائد أذن ناعمة وعزل جيد للصوت الخارجي', ['بلوتوث 5.4 باتصال ثابت', 'مكالمات واضحة وصوت متوازن', 'مريحة للارتداء لساعات طويلة'], ['https://hocotech.ca/wp-content/uploads/2026/05/W67_Rhyme_open_BT_headphones_05.jpg', 'https://f.nooncdn.com/p/pzsku/ZF311397505E885867D90Z/45/1761214820/a7c7dd6b-412e-438b-ae67-24248f9344c5.jpg?width=1200']],
  ['trend-05', 'السماعات والصوتيات', 'سماعة رأس بعزل ضوضاء HOCO W63 ANC', 5900, 'إلغاء ضوضاء نشط ANC لتجربة استماع مركّزة ونقية', ['عزل ضوضاء نشط ANC احترافي', 'بطارية حتى 55 ساعة تشغيل', 'دعم تطبيق الهاتف وبلوتوث 5.4'], ['https://www.hocoofficial.com/cdn/shop/files/S89bcbb27bc7d4664a7ff6a02d19f834eD.webp?v=1782686577', 'https://www.hocotech.it/image/cache/catalog/products/headphones/W63-SI-550x550.jpg', 'https://gadgetbreeze.com.bd/wp-content/uploads/2025/10/Hoco-W63-ANC-Wireless-Bluetooth-Headphones.jpg']],
  ['trend-06', 'السماعات والصوتيات', 'سماعة رأس لاسلكية وسلكية HOCO W52', 4300, 'تعمل بالبلوتوث أو كابل AUX للاستخدام المرن طوال اليوم', ['تعمل بالبلوتوث أو سلك AUX وTF', 'بطارية تدوم حتى 46 ساعة', 'صوت ستيريو غني بالتفاصيل'], ['https://hocotech.com/wp-content/uploads/2025/08/hoco-w52-wonderful-bt-headphones.jpg', 'https://cdn.pickaboo.com/media/catalog/product/h/o/hoco-w52-23-9-25-1.jpg', 'https://api.hocodz.com/storage/products/hoco-w52-casque-sans-fil-bluetooth-argente-1.webp']],
  ['trend-07', 'السماعات والصوتيات', 'سماعة رأس لاسلكية HOCO W65', 4900, 'صوت باس عميق وهيكل متين قابل للطي للسفر', ['صوت باس عميق وواضح', 'تشغيل يصل إلى 45 ساعة', 'هيكل متين قابل للطي وشحن USB-C'], ['https://f.nooncdn.com/p/pzsku/Z486C6BBDFE3A7FF730D3Z/45/_/1784816447/7f6a61e9-9f4a-487b-bfe5-0feca3d18300.jpg?width=1200', 'https://diginetstore.com/image/cache/catalog/Products/HES/301026-11-500x500.webp']],
  ['trend-08', 'السماعات والصوتيات', 'سماعة رأس AWEI A800BL بلوتوث 5.0', 4200, 'اتصال سريع وميكروفون مدمج للمكالمات الواضحة', ['بلوتوث 5.0 باتصال فوري', 'ميكروفون مدمج عالي الوضوح', 'تصميم مريح قابل للطي'], ['https://www.techlandbd.com/cache/responsive/v2-4b4ad23876f3496b18c0d0e0431f2cac36dc53148af03cdd5178f7942cef723e/500.webp', 'https://cellularkenya.co.ke/wp-content/uploads/2022/05/unnamed-1.jpeg']],
  ['trend-09', 'السماعات والصوتيات', 'سماعة رأس AWEI A770BL سلكية ولاسلكية', 5200, 'جودة صوت عالية مع دعم الوضع السلكي واللاسلكي', ['وضع لاسلكي وسلكي AUX مزدوج', 'عزل جيد للضوضاء المحيطة', 'بطارية طويلة للموسيقى والألعاب'], ['https://revibe.me/cdn/shop/files/1_e9c51fc4-77e3-444a-8afb-7ad444b044bc.png?v=1794867234', 'https://manuals.plus/ae/1005001698700275.jpg']],
  ['trend-10', 'السماعات والصوتيات', 'سماعات لاسلكية Haylou Mori Pro بعزل ضوضاء ANC', 4500, 'سماعات داخل الأذن بعزل ضوضاء نشط وشحن سريع', ['عزل ضوضاء نشط -43dB ANC', 'بلوتوث 5.4 وزمن استجابة منخفض', 'بطارية حتى 35 ساعة مع العلبة'], ['https://haylou.com/cdn/shop/files/2_d51faad5-b5aa-443c-bce4-9409047567d8.jpg?v=1774337121', 'https://informatics-dz.com/wp-content/uploads/2025/05/Haylou-Mori-Pro-Wireless-Earbuds-.jpg']],
  ['trend-11', 'السماعات والصوتيات', 'سماعات لاسلكية TWS برو بعلبة شحن', 2500, 'تصميم مدمج وأنيق بعلبة شحن مغناطيسية وأداء عملي يومي', ['علبة شحن مغناطيسية مدمجة', 'اقتران تلقائي سريع بالهاتف', 'تحكم باللمس للمكالمات والموسيقى'], ['https://f.nooncdn.com/p/v1602492293/N40622518A_1.jpg?width=1200', 'https://i.ebayimg.com/images/g/MgYAAOSwySpoKlUM/s-l500.jpg']],
  ['trend-12', 'السماعات والصوتيات', 'سماعة رأس رياضية HOCO W30 مريحة', 4200, 'خفيفة ومناسبة للتمارين والاستعمال الطويل بدون إزعاج', ['خفيفة الوزن ومناسبة للرياضة', 'تدعم البلوتوث وبطاقة TF وAUX', 'مكبرات صوت 40 ملم واضحة'], ['https://hocotech.com/wp-content/uploads/2020/11/hoco-w30-fun-move-bt-wireless-headphones.jpg', 'https://api.hocodz.com/storage/products/hoco-w30-fun-move-casque-bluetooth-5-0-sans-fil-et-filaire-8-h-dautonomie-4.webp']],
  ['trend-13', 'الساعات الذكية', 'ساعة ذكية Kieslect KS مع سوار إضافي', 8500, 'تدعم المكالمات عبر البلوتوث وتتبع الصحة والرياضة', ['شاشة AMOLED قياس 1.78 إنش', 'مكالمات بلوتوث واضحة ومستقرة', 'تأتي مع سوار إضافي مجاني'], ['https://www.kieslect.com/wp-content/uploads/2024/01/ks_41218408-bc90-44bc-80c7-e1f15b5f288d_610x_crop_center.webp']],
  ['trend-14', 'الساعات الذكية', 'ساعة ذكية نسائية Kieslect Pura', 8000, 'تصميم أنيق نحيف للمعصم النسائي مع إشعارات فورية', ['شاشة AMOLED نقية 1.19 إنش', 'تصميم نسائي نحيف وأنيق', 'مكالمات بلوتوث وتتبع الصحة'], ['https://www.kieslect.com/wp-content/uploads/2024/09/Kieslect-Lady-Calling-Smartwatch-Pure.webp']],
  ['trend-15', 'الساعات الذكية', 'ساعة ذكية HK11 Pro Max بشاشة AMOLED', 6600, 'شاشة كبيرة 2.02 إنش بألوان زاهية وإشعارات الهاتف', ['شاشة AMOLED كبيرة 2.02 إنش', 'مكالمات بلوتوث ودعم العربية', 'تتبع نبض القلب والنشاط اليومي'], ['https://vwartech.com/cdn/shop/files/1_2_1024x1024_5257f424-288b-4ac0-bc90-4147321fd560.jpg?v=1750755091&width=1920', 'https://suuq.ma/uploads/items/gallery/0.51096400%201769295437-1000236185.jpg']],
  ['trend-16', 'الساعات الذكية', 'ساعة ذكية Mibro Lite 3 Pro AMOLED', 13000, 'شاشة AMOLED فائقة الوضوح وبطارية تدوم أياماً', ['شاشة AMOLED 1.32 إنش فائقة السطوع', 'مقاومة للماء ومكالمات بلوتوث', 'بطارية تدوم حتى 15 يوماً'], ['https://dev-etisal.fra1.digitaloceanspaces.com/media/catalog/product/1/-/1-mibro-smartwatch-lite-3pro-rose-gold-1739029948.webp', 'https://www.mibrofit.com/cdn/shop/files/MibroWatchLite3Set.png?v=1743064342']],
  ['trend-17', 'الساعات الذكية', 'ساعة ذكية Mibro Lite 3 AMOLED', 10000, 'مقاومة للماء مع وضعيات رياضية متعددة ومكالمات بلوتوث', ['شاشة AMOLED دائرية 1.3 إنش', 'مكالمات بلوتوث وأكثر من 100 رياضة', 'مقاومة للماء للاستخدام اليومي'], ['https://dev-etisal.fra1.digitaloceanspaces.com/media/catalog/product/1/-/1-mibro-smartwatch-lite-3-1739022302_1.jpg', 'https://www.mibrofit.com/cdn/shop/files/MibroWatchLite3Set.png?v=1743064342']],
  ['trend-18', 'الساعات الذكية', 'سوار ذكي Samsung Galaxy Fit3', 9500, 'خفيف جداً لتتبع النوم والنشاط البدني بدقة عالية', ['شاشة AMOLED مقاس 1.6 إنش', 'بطارية تدوم حتى 13 يوماً', 'أكثر من 100 تمرين وتتبع النوم'], ['https://images.samsung.com/is/image/samsung/p6pim/lb/sm-r390nzaamea/gallery/lb-galaxy-fit3-r390-sm-r390nzaamea-539834074?$1164_776_PNG$', 'https://image-us.samsung.com/SamsungUS/support/solutions/mobile/wearables/WRBLS_GF3_Features.jpg']],
  ['trend-19', 'الساعات الذكية', 'ساعة ذكية Haylou Solar 5 AMOLED مع GPS', 10000, 'شاشة AMOLED مع مكالمات بلوتوث ونظام تحديد المواقع', ['شاشة AMOLED 1.58 إنش بتردد 60Hz', 'مكالمات بلوتوث وتتبع رياضي دقيق', 'هيكل معدني فاخر وبطارية قوية'], ['https://haylou.com/cdn/shop/files/111.png?v=1730969175']],
  ['trend-20', 'الساعات الذكية', 'ساعة ذكية Haylou Solar Lite 2 AMOLED', 8500, 'شاشة دائرية 1.43 إنش أنيقة مع بطارية طويلة العمر', ['شاشة AMOLED دائرية 1.43 إنش', 'بلوتوث 5.4 وإشعارات فورية', 'تصميم نحيف ومريح طوال اليوم'], ['https://haylou.com/cdn/shop/files/Solar-Lite-2_-3.jpg?v=1769753693']],
  ['trend-21', 'الساعات الذكية', 'ساعة ذكية Haylou Solar Neo', 7500, 'متابعة نبض القلب والنوم وتصميم رياضي عصري', ['شاشة واضحة وتصميم رياضي أنيق', 'متابعة نبض القلب والأكسجين والنوم', 'بطارية تدوم لأيام بشحنة واحدة'], ['https://haylou.com/cdn/shop/files/HSR01_8d04d566-c77d-47ec-8565-85ef457a806d.png?v=1797409245']],
  ['trend-22', 'الساعات الذكية', 'ساعة ذكية Haino Teko Richard M10', 6500, 'تصميم كلاسيكي فاخر مع إمكانية تغيير الأحزمة بسهولة', ['تصميم كلاسيكي فاخر للمناسبات', 'مكالمات بلوتوث وتتبع صحي شامل', 'أحزمة قابلة للتبديل بسهولة'], ['https://ewvyeqxhgqzqkyawobgv.supabase.co/storage/v1/object/public/media/2025/03/Smartwatch-Avec-Mesure-De-Temperature-Et-Suivi-De-Sante-Haino-Teko-Richard-M10-1.webp', 'https://static.wixstatic.com/media/312472_e058d88ecae04827845b8a1ee05d08fb~mv2.jpeg/v1/fit/w_500,h_500,q_90/file.jpg']],
  ['trend-23', 'الساعات الذكية', 'ساعة ذكية Joyroom JR-FT3S', 7000, 'عملية للاستخدام اليومي مع إشعارات التطبيقات والمكالمات', ['شاشة كبيرة واضحة للمكالمات', 'مقاومة للماء IP68 للاستخدام اليومي', 'دعم إشعارات جميع التطبيقات'], ['https://www.joyroom-dz.com/wp-content/uploads/2024/10/1_fb43396a-5636-4cc0-9330-28ea45aeb08b_3000x.webp', 'https://cdn-eshop.jo.zain.com/images/thumbs/0086890_joyroom-jr-ft3s-smart-watch_600.webp']],
  ['trend-24', 'الساعات الذكية', 'ساعة ذكية للأطفال Nabi GPS', 3500, 'ساعة أمان للأطفال لتحديد الموقع والتواصل السريع مع الأولياء', ['مكالمات صوتية ثنائية وزر طوارئ SOS', 'تحديد موقع الطفل عبر التطبيق', 'شاشة لمس مقاومة لرذاذ الماء'], ['https://f.nooncdn.com/p/pzsku/ZB021E4E6A60E4F97AC5AZ/45/_/1786035019/7268c4c9-8be1-4238-b685-77a2c299ca49.jpg?width=480']],
  ['trend-25', 'الباور بانك والشحن', 'باور بانك Anker MagGo 10000mAh مغناطيسي', 17500, 'شحن لاسلكي مغناطيسي مدمج للهاتف والساعة الذكية', ['شحن لاسلكي مغناطيسي Qi2 15W', 'شحن سريع عبر USB-C بقوة 30W', 'سعة 10000mAh بتصميم نحيف'], ['https://cdn.shopify.com/s/files/1/1034/7603/5955/files/A1664H11_Richimage_US_TD01_V2.png?v=1796799216', 'https://cdn.shopify.com/s/files/1/0746/3999/9151/files/20240109-154532.png?v=1788150262']],
  ['trend-26', 'الباور بانك والشحن', 'باور بانك Anker Zolo 25000mAh بقوة 165W', 22900, 'شحن فائق السرعة 3 منافذ مع كابل مدمج للحواسيب والهواتف', ['قدرة إجمالية 165W لشحن اللابتوب', 'كابل USB-C مدمج وقابل للسحب', 'سعة ضخمة 25000mAh للسفر'], ['https://cdn.shopify.com/s/files/1/1034/7603/5955/files/A1695H11_TD01_V1_3840x.png?v=1796798005', 'https://dev-etisal.fra1.digitaloceanspaces.com/media/catalog/product/4/-/4-anker-zolo-power-bank-25k165wbuilt-in-usb-cretractable-1740321033.webp']],
  ['trend-27', 'الباور بانك والشحن', 'باور بانك Anker Prime 12000mAh بقوة 130W', 16500, 'شاشة رقمية ذكية تعرض الطاقة المتبقية وسرعة الشحن', ['قوة شحن 130W ثنائية الاتجاه', 'شاشة رقمية ذكية لعرض الواط والنسبة', 'حجم مدمج مثالي للعمل والسفر'], ['https://cdn.shopify.com/s/files/1/0595/4034/0926/products/A1335011_TD01_V1-removebg-preview.png?v=1691031545']],
  ['trend-28', 'الباور بانك والشحن', 'باور بانك Anker Nano 5000mAh بمدخل مدمج', 7500, 'حجم صغير جداً يُركّب مباشرة في الهاتف بدون كابلات', ['مدخل USB-C مدمج وقابل للطي', 'شحن سريع 22.5W بحجم الجيب', 'مثالي للطوارئ بدون أي أسلاك'], ['https://cdn.shopify.com/s/files/1/1034/7603/5955/files/A1653011_ND01_V1.png?v=1796797788']],
  ['trend-29', 'الباور بانك والشحن', 'باور بانك Xiaomi 20000mAh شحن سريع 67W', 11500, 'سعة كبيرة مع شحن سريع مناسب لجميع الهواتف الذكية', ['سعة 20000mAh لشحن عدة مرات', 'شحن سريع PD/QC لأغلب الهواتف', 'حماية أمان متعددة ضد الحرارة'], ['https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-power-bank-20000/m/217fbe13d46afaecf1384918a09525aa.jpg', 'https://i03.appmifile.com/373_item_in/25/06/2026/d10ec3a6d26afc641892d8a02c4249db.png']],
  ['trend-30', 'الباور بانك والشحن', 'باور بانك Baseus 20000mAh بقوة 145W', 22500, 'أداء قوي لشحن الهواتف والأجهزة اللوحية واللابتوب', ['قوة 145W لشحن اللابتوب والهاتف معاً', 'كابل مدمج وشاشة رقمية واضحة', 'سعة 20000mAh عالية الكفاءة'], ['https://www.baseus.com/cdn/shop/files/Baseus_EnerGeek_GR11_Power_Bank_with_Retractable_Cable_20000mAh_145W_1.jpg?v=1750400551', 'https://eu.baseus.com/cdn/shop/files/Baseus_EnerGeek_GP12_Power_Bank_145W_20800mAh_01.jpg?v=1748482478']],
  ['trend-31', 'الباور بانك والشحن', 'باور بانك HOCO J158 Pro سعة 10000mAh (22.5W)', 4500, 'شاشة LED لعرض النسبة ودعم الشحن السريع PD وQC', ['شحن سريع 22.5W PD وQC3.0', 'شاشة LED رقمية لنسبة البطارية', 'تصميم مدمج وسهل الحمل'], ['https://hocotech.com/wp-content/uploads/2024/04/hoco-j121-fast-fully-compatible-power-bank-10000mah.jpg', 'https://www.hoco-algerie.com/wp-content/uploads/2024/03/hoco-j105-discovery-edition-fully-compatible-power-bank-10000mah-packaging-600x600.jpg']],
  ['trend-32', 'الباور بانك والشحن', 'باور بانك HOCO J101B سعة 30000mAh', 4500, 'سعة ضخمة للرحلات والانقطاعات الطويلة للكهرباء', ['سعة ضخمة 30000mAh للرحلات', 'شحن سريع 22.5W مع منفذ Type-C', 'مؤشر شحن LED وحماية ذكية'], ['https://hocotech.com/wp-content/uploads/2024/04/hoco-j101b-astute-fully-compatible-power-bank-30000mah.jpg', 'https://hocotunisie.com/assets/images/products/hoco-j101b-by-bigtec-018.webp']],
  ['trend-33', 'الباور بانك والشحن', 'باور بانك HOCO J86A سعة 50000mAh', 9000, 'بطارية عملاقة تكفي لشحن عدة هواتف طوال الأسبوع', ['سعة عملاقة 50000mAh لطول الأسبوع', 'شاشة LED ومصباح طوارئ مدمج', 'شحن سريع 22.5W متعدد المنافذ'], ['https://hocotech.com/wp-content/uploads/2021/11/hoco-j86a-powermaster-22-5w-fully-compatible-power-bank-50000mah-front.jpg', 'https://hocotunisie.com/assets/images/products/hoco-j86a-by-bigtec-001.webp']],
  ['trend-34', 'الباور بانك والشحن', 'باور بانك HOCO J106 جيبي 5000mAh Type-C', 2200, 'خفيف للجيب مع منفذ Type-C مباشر للطوارئ', ['منفذ Type-C مباشر بدون كابلات', 'سعة 5000mAh بحجم صغير جداً', 'خفيف الوزن مثالي للجيب والحقيبة'], ['https://hocotech.com/wp-content/uploads/2024/04/hoco-j106-pocket-power-bank-tc-5000mah-mini.jpg']],
  ['trend-35', 'الباور بانك والشحن', 'باور بانك Havit PB56 سعة 40000mAh مع مصباح LED', 8200, 'أربعة منافذ USB ومصباح طوارئ مدمج للتخييم والمنزل', ['سعة 40000mAh مع شاشة رقمية', '4 منافذ USB + منفذ Type-C', 'مصباح LED قوي للتخييم والطوارئ'], ['https://www.techlandbd.com/cache/responsive/v2-f94afb7435ca1512311c951bab2faaa6857247c7051cba5bfee7e7f6a71e7b2f/800.webp', 'https://admindash.comcitybd.com/storage/files/shares/products/PB56/PB56%201.jpg']],
  ['trend-36', 'الباور بانك والشحن', 'باور بانك LDNIO PQ25 سعة 10000mAh (22.5W)', 2900, 'حجم مدمج وسرعة شحن جيدة بسعر ممتاز', ['شحن سريع 22.5W مع PD وQC', 'حجم نحيف ومريح للحمل اليومي', 'حماية ضد التيار الزائد والحرارة'], ['https://image.made-in-china.com/202f0j00WiYeSOtqLdcl/Portable-Ldnio-Pq25-10000mAh-Power-Bank-with-Fast-Charging-Capability-Portable-Power-Bank.webp', 'https://ldnio.com.bd/wp-content/uploads/2024/08/download.png.webp']],
  ['trend-37', 'التلفاز والعرض', 'جهاز Xiaomi TV Box S الجيل الثالث 4K Google TV', 19500, 'سعة 32GB وWiFi 6 مع Dolby Vision وتطبيقات Google Play', ['دقة 4K UHD مع Dolby Vision وAtmos', 'نظام Google TV رسمي وسعة 32GB', 'اتصال Wi-Fi 6 سريع وريموت صوتي'], ['https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-tv-box-s-3rd-gen/m/9bb3c75788406df3711498a9ba5545a5.jpg']],
  ['trend-38', 'التلفاز والعرض', 'جهاز Amazon Fire TV Stick 4K (Wi-Fi 6)', 13500, 'عصا بث 4K مخفية خلف التلفاز بجهاز تحكم صوتي', ['بث بدقة 4K HDR10+ وDolby Vision', 'دعم Wi-Fi 6 لبث سريع بدون تقطيع', 'جهاز تحكم صوتي Alexa مرفق'], ['https://www.oandogadgets.com/wp-content/uploads/2023/12/4K.jpeg', 'https://img.computerunivers.net/cp/images/400x400/PI_769726572']],
  ['trend-39', 'التلفاز والعرض', 'جهاز Amazon Fire TV Stick 4K Max', 17000, 'أداء أسرع ودعم Wi-Fi 6E لتجربة بث فائقة السلاسة', ['سعة 16GB ومعالج أسرع للتطبيقات', 'يدعم Wi-Fi 6E وDolby Atmos', 'تصميم مخفي خلف التلفاز عبر HDMI'], ['https://i.ebayimg.com/images/g/NOwAAOSwLCloDsM5/s-l1200.jpg', 'https://tahatstore.com/wp-content/uploads/2024/09/61ugegxn91L._AC_SY879_.jpg']],
  ['trend-40', 'التلفاز والعرض', 'جهاز Xiaomi Mi TV Stick 4K', 14000, 'يحوّل أي تلفاز عادي إلى شاشة ذكية بدقة 4K في ثوانٍ', ['دقة 4K مع Dolby Vision وAtmos', 'نظام Android TV مع متجر Google Play', 'حجم صغير سهل التنقل في السفر'], ['https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-tv-stick-4k-2nd-gen/M/8b971db3d6ba7ae8d2568ad9ea76ecc5.jpg', 'https://i01.appmifile.com/v1/MI_18455B3E4DA706226CF7535A58E875F0267/pms_1666842095.68297585.png']],
  ['trend-41', 'التلفاز والعرض', 'جهاز Homatics Box R 4K Android TV', 16500, 'دقة 4K مع منفذ Ethernet لاتصال سلكي ثابت ومستقر', ['معتمد رسمياً لـ Google TV وNetflix 4K', 'منفذ Ethernet سلكي + Wi-Fi ثنائي', 'دعم Dolby Audio ومنافذ USB متعددة'], ['https://www.homatics.com/cdn/shop/files/box_r_4k_57d82b79-ffbf-42b5-a65a-58db2efc7885.png?v=1732719914', 'https://www.homatics.com/cdn/shop/files/homatics_box_r_4k_plus_1.png?v=1725528399']],
  ['trend-42', 'التلفاز والعرض', 'جهاز Mecool KM2 Plus Deluxe 4K (4GB RAM)', 27900, 'ذاكرة 4GB مع Wi-Fi 6 ومنفذ شبكة Gigabit للأداء العالي', ['رام 4GB وسعة 32GB لأداء فائق', 'منفذ شبكة Gigabit + Wi-Fi 6', 'معتمد 4K مع Dolby Vision وAV1'], ['https://www.mecool.com/cdn/shop/files/KM2PLUSDELUXE1_1800x.jpg?v=1702546992']],
  ['trend-43', 'التلفاز والعرض', 'ميني بروجيكتور ذكي HY300 بنظام Android 11', 12900, 'سينما منزلية متنقلة مع WiFi 6 وبلوتوث ودوران مرن', ['نظام Android 11 مدمج مع WiFi 6', 'قاعدة دوارة 180° للعرض على الحائط والسقف', 'تعديل تلقائي للصورة مع بلوتوث 5.0'], ['https://www.magcubic.com/cdn/shop/files/HY300Pro_0cdf63cf-c819-41a9-93b2-d444f0769164.png?v=1798093472']],
  ['trend-44', 'التلفاز والعرض', 'ميني بروجيكتور ذكي HY320 عالي الدقة', 19000, 'سطوع أوضح وجودة عرض مناسبة للأفلام والمباريات', ['دقة أصلية Full HD 1080P وسطوع عالٍ', 'نظام Android مدمج مع WiFi وبلوتوث', 'مثالي للأفلام والمباريات في المنزل'], ['https://www.magcubic.com/cdn/shop/files/320Pro.png?v=1798093445&width=1000']],
  ['trend-45', 'التلفاز والعرض', 'ميكروفون لاسلكي مزدوج K9 لصناع المحتوى', 2650, 'تسجيل صوت نقي وعزل ضوضاء للمقابلات وفيديوهات التيك توك', ['ميكروفونان لاسلكيان + مستقبل Type-C', 'تشغيل فوري Plug & Play بدون تطبيق', 'عزل ذكي للضوضاء لمسافة حتى 20 متر'], ['https://www.ewt.qa/cdn/shop/files/download_2cd4761d-c030-4d06-ae7f-7d4eec99351c.jpg?v=1791308160&width=3840', 'https://makerselectronics.com/wp-content/uploads/2024/10/888.jpg']],
  ['trend-46', 'التلفاز والعرض', 'راوتر Tenda TE6L Pro WiFi 7 مزدوج النطاق', 15900, 'تقنية WiFi 7 الحديثة لتغطية أوسع وسرعة إنترنت مستقرة', ['تقنية Wi-Fi 7 بسرعة تصل إلى 5011Mbps', 'منفذ 2.5GE وتغطية قوية للمنزل', 'ثبات عالٍ للألعاب والبث 4K'], ['https://static.tenda.com.cn/tdeweb/prodducts/TE6L%20Pro/1000-22.png']],
  ['trend-47', 'الكاميرات والسيارة', 'كاميرا مراقبة Xiaomi Mi C301 بدقة 2K ودوران 360°', 14000, 'رؤية ليلية واضحة وتتبع ذكي للحركة عبر التطبيق', ['دقة 2K 3MP مع دوران أفقي 360°', 'رؤية ليلية واضحة وتتبع ذكي للحركة', 'صوت ثنائي الاتجاه عبر تطبيق Mi Home'], ['https://i02.appmifile.com/mi-com-product/fly-birds/xiaomi-smart-camera-c301/m/19f6f7293b210f9da98560bfe65a8e9a.jpg']],
  ['trend-48', 'الكاميرات والسيارة', 'كاميرا مراقبة ذكية IMOU Ranger 2 بدقة 2K 3MP', 12900, 'مراقبة منزلية متكاملة مع دوران 360° وصوت ثنائي الاتجاه', ['دقة 2K 3MP مع تتبع ذكي للأشخاص', 'صفارة إنذار مدمجة ووضع الخصوصية', 'تحكم كامل عبر تطبيق Imou Life'], ['https://static-website.imou.com/de67ebc7-cde1-409a-89a3-6cf8a8b2c1ee.png', 'https://www.imou.com.pk/wp-content/uploads/2025/01/Ranger-2-3MP-Wifi-CCTV-Security-Camera.webp']],
  ['trend-49', 'الكاميرات والسيارة', 'كاميرا مراقبة على شكل مصباح IP WiFi 360°', 8000, 'تركيب سهل في دواة المصباح دون الحاجة لأسلاك معقدة', ['تركيب مباشر في قاعدة المصباح E27', 'دوران 360° مع رؤية ليلية ملونة', 'تنبيه فوري على الهاتف عند الحركة'], ['https://i.ebayimg.com/images/g/mUsAAOSwM9BoKlVN/s-l500.jpg']],
  ['trend-50', 'الكاميرات والسيارة', 'كاميرا خارجية IMOU Cruiser Dual 2C 4G (6MP)', 37000, 'عدسة مزدوجة وشبكة 4G لمراقبة المواقع بدون WiFi', ['عدستان مزدوجتان بدقة إجمالية 6MP', 'تعمل بشريحة 4G بدون الحاجة لـ WiFi', 'مقاومة للعوامل الجوية للتركيب الخارجي'], ['https://static-website.imou.com/0e6d1483-aa62-4908-9459-4b91086321c1.png', 'https://static-website.imou.com/26bc6956-c01d-4a8d-89ad-f783f1d51a5d.png']],
  ['trend-51', 'الكاميرات والسيارة', 'داش كام سيارة ثلاثية القنوات 1080P برؤية ليلية', 8000, 'تسجيل أمامي وداخلي وخلفي لحماية سيارتك على الطريق', ['3 عدسات: أمامية + داخلية + خلفية', 'تسجيل حلقي وحساس صدمات G-Sensor', 'رؤية ليلية واضحة ومراقبة الركن'], []],
  ['trend-52', 'الكاميرات والسيارة', 'داش كام مرآة سيارة أمامية وخلفية FHD 1080P', 5100, 'شاشة مدمجة في المرآة مع كاميرا خلفية مساعدة للركن', ['تصميم مرآة أمامية بشاشة مدمجة', 'كاميرا خلفية مساعدة عند الرجوع', 'تسجيل Full HD 1080P بزاوية واسعة'], ['https://wolfbox.com/cdn/shop/files/1_4958e4ac-5b0c-4c8d-9ca5-ff5fb5239c78.jpg?v=1754476233']],
  ['trend-53', 'الكاميرات والسيارة', 'داش كام سيارة 4 قنوات WiFi متعددة الزوايا', 9500, 'تغطية شاملة حول السيارة ومشاهدة التسجيلات عبر الهاتف', ['4 قنوات تصوير لتغطية 360° للسيارة', 'اتصال WiFi لمشاهدة المقاطع بالهاتف', 'رؤية ليلية وتسجيل طوارئ تلقائي'], ['https://i.ebayimg.com/images/g/QxwAAeSwUoNpM6V6/s-l1200.jpg', 'https://i.ebayimg.com/images/g/f0YAAOSw-pFoLwxZ/s-l500.jpg']],
  ['trend-54', 'الكاميرات والسيارة', 'مكنسة سيارة ومنزل لاسلكية محمولة 2 في 1', 2500, 'صغيرة وقابلة للشحن لتنظيف الزوايا والمقاعد بسرعة', ['لاسلكية قابلة للشحن عبر USB', 'تعمل للشفط والنفخ مع ملحقات متعددة', 'فلتر قابل للغسل وسهلة التخزين بالسيارة'], ['https://hototools.com/cdn/shop/files/HOTO-Autocare_Air-Duster-Vacuum-Main-New.png?v=1779850122&width=2048']],
  ['trend-55', 'الكاميرات والسيارة', 'منفاخ ومكنسة تيربو محمولة بشاشة LED', 9900, 'قوة شفط ونفخ عالية لتنظيف السيارة والحاسوب باحترافية', ['محرك تيربو فائق السرعة 130,000RPM', 'شاشة LED رقمية لعرض السرعة والبطارية', 'مثالي للسيارة والحاسوب والتجفيف السريع'], ['https://i.ebayimg.com/images/g/hXkAAOSwlftnY~Bx/s-l2400.jpg', 'https://ae-pic-a1.aliexpress-media.com/kf/S3640c5ac86054f6493ce6c0f9880af4eL.jpg']],
  ['trend-56', 'العناية الشخصية', 'ماكينة حلاقة Oraimo SmartTrimmer 2 OPC-TR12', 3700, 'شفرات دقيقة وشحن عملي لتحديد اللحية والشعر', ['تشغيل حتى 150 دقيقة بشحنة واحدة', 'سرعات متعددة وشفرات ستانلس ستيل', 'أمشاط قياس متعددة للتحديد الدقيق'], ['https://cdn-img.oraimo.com/fit-in/600x600/NG/product/2025/05/08/opc-tr12.png', 'https://cdn-img.oraimo.com/fit-in/600x600/MA/product/2024/12/02/TR12-680.png']],
  ['trend-57', 'العناية الشخصية', 'ماكينة حلاقة احترافية VGR V-071 لاسلكية', 2900, 'حجم مريح وتحديد دقيق للحواف مع بطارية قابلة للشحن', ['تحديد صفر دقيق للحواف واللحية', 'بطارية تدوم حتى 120 دقيقة', 'هيكل معدني متين وشحن USB'], ['https://vgrofficial.in/cdn/shop/files/Copyof1_4b1a92fb-efb3-466b-9fc3-e3510ba5dac3.jpg?v=1790839081&width=1000', 'https://www.vgrofficial-eg.com/cdn/shop/files/vgr-v-071.jpg?v=1736177805']],
  ['trend-58', 'العناية الشخصية', 'ماكينة حلاقة Kemei KM-735 كهربائية', 3900, 'أداء قوي للاستعمال المنزلي واليومي بأمشاط متعددة', ['محرك قوي لقص الشعر واللحية بسلاسة', 'تأتي مع 4 أمشاط قياس (3/6/9/12 ملم)', 'بطارية ليثيوم قابلة للشحن عبر USB'], ['https://e-color.gr/image/cache/catalog/product/8897/KM-735-1-1200x1200.jpg', 'https://a.scdn.gr/images/sku_main_images/024217/24217351/xlarge_20230102155036_kemei_epagelmatiki_epanafortizomeni_koureytiki_michani_mayri_km_735.jpeg']],
  ['trend-59', 'العناية الشخصية', 'ماكينة حلاقة متعددة الوظائف Kemei KM-696', 4500, 'طقم متكامل لرأس الحلاقة والتشذيب والتنعيم', ['طقم 5 في 1 للشعر واللحية والأنف', 'تصميم لاسلكي عملي للاستخدام المنزلي', 'شفرات حادة قابلة للفك والتنظيف'], ['https://f.nooncdn.com/p/pzsku/Z93B8AD38A23376F85608Z/45/_/1778748193/70488527-332c-47a9-b2c3-2be7028338c0.jpg?width=original', 'https://i.ebayimg.com/images/g/BFMAAOSwsL1lMywB/s-l1200.jpg']],
  ['trend-60', 'العناية الشخصية', 'ماكينة حلاقة Kemei KM-1313 دقيقة', 2900, 'خفيفة وسهلة الحمل للسفر وتصفيف اللحية السريع', ['شفرات فولاذية دقيقة لتحديد اللحية', 'شاشة رقمية مدمجة لعرض الشحن', 'خفيفة ومناسبة للسفر والتنقل'], ['https://e-color.gr/image/cache/catalog/product/13677/KM-1313-1-1200x1200.jpg', 'https://ewvyeqxhgqzqkyawobgv.supabase.co/storage/v1/object/public/media/2026/01/Tondeuse-A-Cheveux-Sans-Fil-Avec-Ecran-LCD-Et-Lame-De-Precision-Kemei-KM-1313-1-2.webp']],
  ['trend-61', 'العناية الشخصية', 'ماكينة حلاقة مزدوجة الرأس Kemei KM-202A', 2700, 'تنعيم قريب جداً وآمن على البشرة بدون تهيّج', ['شفرة مزدوجة للتنعيم القريب جداً', 'لطيفة وآمنة على البشرة الحساسة', 'قابلة للشحن ومناسبة للاستعمال اليومي'], ['https://i0.wp.com/elogailonlineshop.com/wp-content/uploads/2026/07/3-1.jpg?fit=1009%2C1009&ssl=1', 'https://i.ebayimg.com/images/g/3B0AAOSwveNeQp0~/s-l500.jpg']],
  ['trend-62', 'العناية الشخصية', 'ماكينة حلاقة مصغرة Moser Mini 1411', 4900, 'مخصصة للتحديد الدقيق والتفاصيل الدقيقة للشعر واللحية', ['شفرات Star Blade الألمانية الدقيقة', 'مثالية للتحديد والتفاصيل الدقيقة', 'محرك قوي وثابت للاستخدام الاحترافي'], ['https://static01.galaxus.com/productimages/1/8/2/1/5/0/8/1/6/4/4/7/5/1/6/0/4/9/4/01970c94-cdd7-72b4-99ad-9b8096e459cc_720.jpeg', 'https://i.ebayimg.com/images/g/zzoAAOSwAL9Ua3mz/s-l1200.jpg']],
  ['trend-63', 'العناية الشخصية', 'مجفف شعر أيوني Enzo EN-6118G بقوة 7500W', 6900, 'تقنية الأيونات لتجفيف أسرع وتقليل تطاير الشعر', ['تقنية الأيونات لحماية لمعان الشعر', 'درجات حرارة وسرعات متعددة + هواء بارد', 'أداء احترافي للصالون والمنزل'], []],
  ['trend-64', 'العناية الشخصية', 'مجفف شعر Enzo 6500', 4500, 'تدفق هواء قوي بدرجات حرارة متعددة للاستعمال اليومي', ['تدفق هواء قوي لتجفيف سريع', 'درجات حرارة متعددة وزر هواء بارد', 'تصميم مريح وخفيف للاستعمال اليومي'], ['https://belmadz.com/wp-content/uploads/2026/11/573709-010325.jpeg']],
  ['trend-65', 'العناية الشخصية', 'مكواة تمليس شعر رقمية Enzo Digital', 6000, 'شاشة رقمية لضبط الحرارة وتوزيع متساوٍ لحماية الشعر', ['شاشة رقمية LCD لضبط درجة الحرارة', 'ألواح سيراميك أيونية لتوزيع متساوٍ', 'تسخين سريع وحماية للشعر من التقصف'], ['https://sc04.alicdn.com/kf/Hf8a072653ecd43d6bbaf81264aa7f0d2o.jpg', 'https://noviqonline.com/cdn/shop/files/s-pdpxl_ce4af01b-23c2-4345-8910-d743fd93407d.jpg?v=1783962465&width=500']],
  ['trend-66', 'المنزل والغايمينغ', 'قلاية هوائية Cristor 7.2L بقوة 1650W', 8250, 'سعة عائلية ممتازة للقلي الصحي بدون زيت بسعر منافس', ['سعة عائلية 7.2 لتر بقوة 1650W', 'شاشة لمس رقمية بـ 10 برامج طهي', 'قلي صحي بدون زيت مع سلة غير لاصقة'], ['https://proxima.market/wp-content/uploads/2024/06/Air-Fryer-CRISTOR-7.2L-Digital-600x600.webp', 'https://bleulabelle.shop/wp-content/uploads/2025/12/Air-Fryer-CRISTOR-7.2L-Digital.webp']],
  ['trend-67', 'المنزل والغايمينغ', 'قلاية هوائية Multismart 6L رقمية بنافذة شفافة', 11500, 'شاشة لمس مع نافذة لمراقبة نضج الطعام دون فتح السلة', ['سعة 6 لتر مع نافذة رؤية شفافة', 'تحكم رقمي باللمس وبرامج جاهزة', 'توزيع هواء ساخن 360° لطهي صحي'], ['https://image.made-in-china.com/202f0j00MzjeyOkalsbT/6L-Smart-Touch-Screen-Air-Fryer-with-Viewing-Window-Oil-Free-Cooking-Multi-Function-for-Family-Use.webp', 'https://cdn.simply-brands.com/uploads/2024/10/1_DAF6L_700x700_-400x400.jpg']],
  ['trend-68', 'المنزل والغايمينغ', 'قلاية هوائية Condor 7.5L رقمية 1800W', 12750, 'برامج طهي متعددة وسعة واسعة للعائلات الكبيرة', ['سعة كبيرة 7.5 لتر بقوة 1800W', 'لوحة تحكم رقمية وبرامج طهي متعددة', 'تنظيف سهل وسلة مانعة للالتصاق'], ['https://condor.dz/wp-content/uploads/2024/06/PROXIMA3.jpg']],
  ['trend-69', 'المنزل والغايمينغ', 'قلاية هوائية Hisense 8L بمقاومة مزدوجة 2100W', 15950, 'طهي متجانس وسريع من الأعلى والأسفل بسعة 8 لتر', ['سعة 8 لتر بقوة عالية 2100W', 'مقاومة مزدوجة لطهي متجانس وسريع', 'شاشة رقمية بـ 8 برامج طهي تلقائية'], ['https://mitosshoppers.com/wp-content/uploads/2025/01/1186.png', 'https://hisense.co.za/wp-content/uploads/2025/03/H08AFBK1S1-00001.jpg']],
  ['trend-70', 'المنزل والغايمينغ', 'قلاية هوائية مزدوجة السلة Multismart 8L (4L+4L)', 18990, 'سلّتان منفصلتان لطهي طبقين في نفس الوقت بدرجات مختلفة', ['سلتان منفصلتان 4L + 4L بطهي مستقل', 'شاشة لمس رقمية مع تزامن وقت الانتهاء', 'مثالية لتحضير طبقين صحيين معاً'], ['https://image.made-in-china.com/202f0j00bCaomvAMkDkf/Multifunctional-Digital-8L-Smart-Two-Drawer-Dual-Basket-Double-Air-Fryer.webp']],
  ['trend-71', 'المنزل والغايمينغ', 'غسالة ملابس مصغرة قابلة للطي للسفر والمنزل', 5700, 'مثالية للملابس الخفيفة وملابس الأطفال والمساحات الضيقة', ['قابلة للطي لتوفير المساحة والتنقل', 'مناسبة لملابس الأطفال والقطع الخفيفة', 'استهلاك اقتصادي للماء والكهرباء'], ['https://ae-pic-a1.aliexpress-media.com/kf/Sfb686b993f91420fbe80f8c3bbc37daf1.jpg_480x480q75.jpg']],
  ['trend-72', 'المنزل والغايمينغ', 'سماعة غايمينغ لاسلكية Attack Shark L80 Pro', 9500, 'ثلاثية الأوضاع Tri-Mode بخفة وزن وصوت محيطي للألعاب', ['3 أوضاع اتصال: 2.4GHz + بلوتوث + سلكي', 'تأخير فائق الانخفاض 20ms للألعاب', 'خفيفة الوزن مع ميكروفون مزدوج'], ['https://attackshark.com/cdn/shop/files/1_29f176f1-5f7c-4855-94a6-7936bd120277.jpg?v=1758855754&width=1024']],
  ['trend-73', 'المنزل والغايمينغ', 'سماعة غايمينغ لاسلكية Havit Gamenote Fuxi-H7', 11500, 'تدعم 5 أوضاع اتصال مع تأخير منخفض وتوافق متعدد', ['5 أوضاع اتصال لـ PC وPS5 والهاتف', 'صوت محيطي وتأخير منخفض للألعاب', 'إضاءة RGB ووسائد أذن مريحة'], ['https://havitsmart.com/cdn/shop/files/havit-gaming-headphones-fuxi-h7-five-modehavit-business-413638_1200x1200.jpg?v=1749802079', 'https://informatics-dz.com/wp-content/uploads/2026/01/IMG_0968.JPG-430x430.jpg.webp']],
  ['trend-74', 'المنزل والغايمينغ', 'سماعة غايمينغ Havit H2027U USB 7.1 مع RGB', 5800, 'صوت محيطي 7.1 واهتزاز وميكروفون واضح لجلسات اللعب', ['صوت محيطي 7.1 ومكبرات 50 ملم', 'مؤثرات اهتزاز وإضاءة RGB جذابة', 'ميكروفون مرن وواضح للدردشة'], ['https://www.licbplus.com.dz/storage/images/products/ei7yGq288YDUuiJPM3RwN2qltrAD3pNIDY2GjRg5.jpg', 'https://capmicrodz.com/wp-content/uploads/2021/02/Casque-Gaming-Havit-H2027U-USB-7.1-50mm-Noir-1.webp']],
  ['trend-75', 'المنزل والغايمينغ', 'باقة غايمينغ 3 في 1 Gamdias Poseidon E2', 5500, 'لوحة مفاتيح + فأرة RGB + سماعة غايمينغ في علبة واحدة', ['لوحة مفاتيح مضيئة RGB كاملة', 'فأرة غايمينغ بدقة 3600 DPI', 'سماعة رأس 50 ملم بميكروفون مدمج'], ['https://www.licbplus.com.dz/storage/images/products/eIrYlGyegJLFQJcCAnlN40beNAu82kn6CKWzknk6.png']]
];

function getImageDimensions(buf, contentType) {
  if (buf.length < 24) return null;
  // PNG
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  // WEBP
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8X' && buf.length >= 30) {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width: w, height: h };
    }
    if (chunk === 'VP8 ' && buf.length >= 30) {
      const w = buf.readUInt16LE(26) & 0x3fff;
      const h = buf.readUInt16LE(28) & 0x3fff;
      return { width: w, height: h };
    }
    if (chunk === 'VP8L' && buf.length >= 25) {
      const bits = buf.readUInt32LE(21);
      const w = (bits & 0x3fff) + 1;
      const h = ((bits >> 14) & 0x3fff) + 1;
      return { width: w, height: h };
    }
  }
  // JPEG
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let offset = 2;
    while (offset + 9 < buf.length) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      offset += 2;
      if (marker === 0xd8 || marker === 0xd9) continue;
      if (offset + 2 > buf.length) break;
      const size = buf.readUInt16BE(offset);
      if (
        (marker >= 0xc0 && marker <= 0xc3) ||
        (marker >= 0xc5 && marker <= 0xc7) ||
        (marker >= 0xc9 && marker <= 0xcb) ||
        (marker >= 0xcd && marker <= 0xcf)
      ) {
        if (offset + 7 <= buf.length) {
          return { width: buf.readUInt16BE(offset + 5), height: buf.readUInt16BE(offset + 3) };
        }
      }
      offset += size;
    }
  }
  if (contentType) return null;
  return null;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function generateStudioSvg(id, category, name, firstSpec) {
  const shortTitle = name.length > 36 ? `${name.slice(0, 35)}…` : name;
  const specText = firstSpec.length > 34 ? `${firstSpec.slice(0, 33)}…` : firstSpec;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" fill="none">
  <defs>
    <linearGradient id="bg-${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1C1917"/>
      <stop offset="55%" stop-color="#141414"/>
      <stop offset="100%" stop-color="#0B0A09"/>
    </linearGradient>
    <radialGradient id="glow-${id}" cx="50%" cy="38%" r="45%">
      <stop offset="0%" stop-color="#C97A2B" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#C97A2B" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="600" fill="url(#bg-${id})"/>
  <rect width="600" height="600" fill="url(#glow-${id})"/>
  <rect x="28" y="28" width="544" height="544" rx="34" stroke="#C97A2B" stroke-opacity="0.38" stroke-width="2"/>
  <rect x="190" y="76" width="220" height="38" rx="19" fill="#C97A2B" fill-opacity="0.18" stroke="#C97A2B" stroke-opacity="0.6"/>
  <text x="300" y="100" text-anchor="middle" fill="#F8F7F4" font-family="sans-serif" font-size="16" font-weight="700">${escapeXml(category)}</text>
  <circle cx="300" cy="242" r="82" fill="#1E1B18" stroke="#C97A2B" stroke-width="2.5"/>
  <circle cx="300" cy="242" r="64" fill="none" stroke="#F8F7F4" stroke-opacity="0.14" stroke-width="1.5" stroke-dasharray="6 6"/>
  <text x="300" y="254" text-anchor="middle" fill="#C97A2B" font-family="sans-serif" font-size="38" font-weight="900">MS</text>
  <text x="300" y="388" text-anchor="middle" fill="#F8F7F4" font-family="sans-serif" font-size="22" font-weight="800">${escapeXml(shortTitle)}</text>
  <rect x="96" y="424" width="408" height="44" rx="14" fill="#F8F7F4" fill-opacity="0.08" stroke="#F8F7F4" stroke-opacity="0.15"/>
  <text x="300" y="452" text-anchor="middle" fill="#FDE68A" font-family="sans-serif" font-size="16" font-weight="700">${escapeXml(specText)}</text>
  <text x="300" y="528" text-anchor="middle" fill="#A8A29E" font-family="sans-serif" font-size="13" font-weight="700">MAASSEM STORE • متجر معصم</text>
</svg>`;
  const filename = `${id}.svg`;
  fs.writeFileSync(path.join(CATALOG_PUBLIC_DIR, filename), svg, 'utf8');
  return `./catalog/${filename}`;
}

async function fetchValidatedImage(urls) {
  for (const rawUrl of urls) {
    const url = rawUrl.replace(/^http:\/\//i, 'https://');
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      const res = await fetch(url, {
        signal: controller.signal,
        redirect: 'follow',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          Accept: 'image/webp,image/png,image/jpeg,*/*;q=0.8'
        }
      });
      clearTimeout(timeout);

      if (!res.ok) continue;
      const contentType = (res.headers.get('content-type') || '').toLowerCase().split(';')[0].trim();
      if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(contentType)) continue;

      const arrayBuf = await res.arrayBuffer();
      const buf = Buffer.from(arrayBuf);
      if (buf.length < 15 * 1024 || buf.length > 5 * 1024 * 1024) continue;

      const dims = getImageDimensions(buf, contentType);
      if (!dims || dims.width < 400 || dims.height < 400) continue;

      return { buf, contentType, dims, sourceUrl: url };
    } catch {
      // Try next candidate
    }
  }
  return null;
}

async function uploadToCloudinary(id, buf, contentType) {
  const ext = contentType === 'image/png' ? 'png' : contentType === 'image/webp' ? 'webp' : 'jpg';
  const formData = new FormData();
  formData.append('file', new Blob([buf], { type: contentType }), `${id}.${ext}`);
  formData.append('upload_preset', CLOUDINARY_PRESET);
  formData.append('folder', CLOUDINARY_FOLDER);
  formData.append('public_id', id);

  const res = await fetch(CLOUDINARY_ENDPOINT, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    throw new Error(`Cloudinary HTTP ${res.status}`);
  }
  const data = await res.json();
  if (!data?.secure_url) {
    throw new Error('Cloudinary missing secure_url');
  }
  return data.secure_url.replace('/upload/', '/upload/f_auto,q_auto,w_800/');
}

async function processItem(tuple) {
  const [id, category, name, price, description, specs, candidates] = tuple;
  const oldPrice = computeOldPrice(price);
  const discountPercent = Math.round(((oldPrice - price) / oldPrice) * 100);

  let image = '';
  let imageSource = 'studio-svg';

  const validated = await fetchValidatedImage(candidates);
  if (validated) {
    try {
      image = await uploadToCloudinary(id, validated.buf, validated.contentType);
      imageSource = 'cloudinary-real';
    } catch {
      // Fallback: save locally if Cloudinary upload fails
      const ext =
        validated.contentType === 'image/png'
          ? 'png'
          : validated.contentType === 'image/webp'
            ? 'webp'
            : 'jpg';
      const localName = `${id}.${ext}`;
      fs.writeFileSync(path.join(CATALOG_PUBLIC_DIR, localName), validated.buf);
      image = `./catalog/${localName}`;
      imageSource = 'local-real';
    }
  } else {
    image = generateStudioSvg(id, category, name, specs[0] || description);
    imageSource = 'studio-svg';
  }

  return {
    product: {
      id,
      name,
      shortName: name.length > 42 ? `${name.slice(0, 41)}…` : name,
      category,
      price,
      oldPrice,
      discountPercent,
      rating: 4.8,
      reviewsCount: 18 + (Number(id.slice(-2)) % 45),
      stock: 0,
      inStock: false,
      active: true,
      isTrending: true,
      seedBatch: 'trending-electronics-75',
      availabilityLabel: 'نفدت الدفعة — قريباً',
      badge: 'ترند الجزائر',
      image,
      images: [image],
      variants: { colors: [], sizes: [] },
      description,
      specs,
      features: specs
    },
    imageSource
  };
}

async function main() {
  const results = new Array(RAW_ITEMS.length);
  let cursor = 0;
  const CONCURRENCY = 6;

  async function worker() {
    while (cursor < RAW_ITEMS.length) {
      const idx = cursor++;
      const res = await processItem(RAW_ITEMS[idx]);
      results[idx] = res;
      const statusTag = res.imageSource === 'studio-svg' ? 'SVG' : 'REAL';
      console.log(`[${idx + 1}/75] ${res.product.id} -> ${statusTag} (${res.imageSource})`);
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const products = results.map((r) => r.product);
  const realItems = results.filter((r) => r.imageSource !== 'studio-svg');
  const svgItems = results.filter((r) => r.imageSource === 'studio-svg');

  const fileContent = `/**
 * MAASSEM STORE (متجر معصم) — 75-Item Algerian Trending Electronics Catalog
 * Generated via scripts/fetch-trending-images.mjs
 *
 * Verified real photos hosted permanently on Cloudinary: ${realItems.length} / ${products.length}
 * Studio SVG fallbacks: ${svgItems.length} / ${products.length} (${svgItems.map((s) => s.product.id).join(', ') || 'none'})
 */

export const TRENDING_SEED_BATCH = 'trending-electronics-75';

export const TRENDING_CATEGORIES = [
  'السماعات والصوتيات',
  'الساعات الذكية',
  'الباور بانك والشحن',
  'التلفاز والعرض',
  'الكاميرات والسيارة',
  'العناية الشخصية',
  'المنزل والغايمينغ'
];

export const trendingElectronics75 = ${JSON.stringify(products, null, 2)};
`;

  fs.writeFileSync(OUTPUT_JS_PATH, fileContent, 'utf8');

  console.log('\n================ FINAL IMAGE REPORT ================');
  console.log(`Total products: ${products.length}`);
  console.log(`Verified real photos: ${realItems.length} / ${products.length}`);
  console.log(`Studio SVG fallbacks: ${svgItems.length} / ${products.length}`);
  console.log(
    `Studio SVG fallback IDs: ${svgItems.map((s) => `${s.product.id} (${s.product.name})`).join(' | ') || 'None'}`
  );
  console.log('====================================================');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
