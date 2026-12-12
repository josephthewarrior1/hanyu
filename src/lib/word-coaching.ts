import { bi, type Bilingual } from "./bilingual";

// Keep the original lesson IDs so a learner's saved attempts and review cards
// still refer to the same word pair when the label or coaching changes.
export const wordCoaching: Record<
  string,
  { title: Bilingual; tip: Bilingual }
> = {
  "greetings-1": {
    title: bi("Say hello and thanks", "Halo dan terima kasih"),
    tip: bi(
      "Say 你好 when you meet someone. When thanking them, keep the second syllable of 谢谢 (xièxie) short and light.",
      "Ucapkan 你好 saat bertemu. Saat berterima kasih, baca suku kata kedua 谢谢 (xièxie) dengan singkat dan ringan.",
    ),
  },
  "greetings-2": {
    title: bi("Say goodbye", "Berpamitan"),
    tip: bi(
      "Say 我先走了 to let someone know you're heading off. Follow with 再见 to say goodbye.",
      "Saat pamit, ucapkan 我先走了, artinya “saya pergi dulu”. Lanjutkan dengan 再见, “sampai jumpa”.",
    ),
  },
  "greetings-3": {
    title: bi("Greet your teacher", "Menyapa guru"),
    tip: bi(
      "You can replace 你 in 你好 with a title. Say 老师好 to greet your teacher, or 王老师好 if their surname is Wang.",
      "Kamu bisa mengganti 你 dalam 你好 dengan sapaan. Ucapkan 老师好 kepada guru atau 王老师好 jika marganya Wang.",
    ),
  },
  "numbers-1": {
    title: bi("Count one and two", "Menghitung satu dan dua"),
    tip: bi(
      "Count aloud with 一、二. When counting people, say 一个人 for one person and 两个人 for two.",
      "Saat menghitung, ucapkan 一、二. Kalau menghitung orang, sebut 一个人 untuk satu orang dan 两个人 untuk dua orang.",
    ),
  },
  "numbers-2": {
    title: bi("Count people and books", "Berapa orang dan buku?"),
    tip: bi(
      "Choose the counter to match the noun. Try 三个人 for three people and 四本书 for four books, then swap the numbers.",
      "Pilih kata penggolong sesuai bendanya. Coba 三个人 untuk tiga orang dan 四本书 untuk empat buku, lalu tukar angkanya.",
    ),
  },
  "numbers-3": {
    title: bi("Order by quantity", "Memesan sesuai jumlah"),
    tip: bi(
      "Say 五个苹果 for five apples. For six glasses of water, switch from 个 to 杯 and say 六杯水.",
      "Lima apel disebut 五个苹果. Untuk enam gelas air, ganti 个 dengan 杯 lalu ucapkan 六杯水.",
    ),
  },
  "family-1": {
    title: bi("Introduce your parents", "Mengenalkan orang tua"),
    tip: bi(
      "In 妈妈 (māma) and 爸爸 (bàba), only the first syllable carries the full tone. Keep the second one light.",
      "Dalam 妈妈 (māma) dan 爸爸 (bàba), hanya suku kata pertama yang bernada penuh. Ucapkan yang kedua dengan ringan.",
    ),
  },
  "family-2": {
    title: bi("Talk about siblings", "Bercerita tentang kakak"),
    tip: bi(
      "哥哥 is an older brother and 姐姐 an older sister. For a younger brother or sister, use 弟弟 or 妹妹.",
      "哥哥 berarti kakak laki-laki dan 姐姐 kakak perempuan. Untuk adik laki-laki gunakan 弟弟, untuk adik perempuan gunakan 妹妹.",
    ),
  },
  "family-3": {
    title: bi("Visit a friend", "Bertamu ke rumah teman"),
    tip: bi(
      "Put 朋友 before 家 to talk about a friend's home. 我在朋友家 means “I'm at a friend's place.”",
      "Gabungkan 朋友 dan 家 untuk menyebut rumah teman. 我在朋友家 berarti “aku sedang di rumah teman”.",
    ),
  },
  "food-1": {
    title: bi("Choose a drink", "Memilih minuman"),
    tip: bi(
      "Offer water or tea by asking “喝水还是喝茶？” A short answer like 喝茶 is enough.",
      "Tawarkan air atau teh dengan bertanya “喝水还是喝茶？” Cukup jawab 喝茶 kalau kamu memilih teh.",
    ),
  },
  "food-2": {
    title: bi("Order rice or noodles", "Memesan nasi atau mi"),
    tip: bi(
      "Use 碗 for a bowl of either dish. 一碗米饭 is a bowl of cooked rice and 一碗面条 is a bowl of noodles.",
      "Gunakan 碗 untuk kedua hidangan ini. 一碗米饭 berarti semangkuk nasi dan 一碗面条 berarti semangkuk mi.",
    ),
  },
  "food-3": {
    title: bi("Ask about food", "Menanyakan menu makan"),
    tip: bi(
      "In 你吃什么？ the question word follows 吃. Replace 什么 with the food to answer, as in 我吃苹果.",
      "Dalam 你吃什么？ kata tanya ada setelah 吃. Ganti 什么 dengan makanannya saat menjawab, misalnya 我吃苹果.",
    ),
  },
  "time-1": {
    title: bi("Pick a day", "Menentukan hari"),
    tip: bi(
      "Keep the plan and change the day. 我今天去 means “I'm going today.” Swap 今天 for 明天 to move it to tomorrow.",
      "Coba ubah harinya saja. 我今天去 berarti “aku pergi hari ini”. Ganti 今天 dengan 明天 agar rencananya pindah ke besok.",
    ),
  },
  "time-2": {
    title: bi("Tell the time", "Menyebut jam"),
    tip: bi(
      "Ask for the time with “现在几点？” Replace 几 with the hour to answer. For two o'clock, say 两点.",
      "Tanyakan jam dengan “现在几点？” Untuk menjawab, ganti 几 dengan angkanya. Pukul dua disebut 两点.",
    ),
  },
  "time-3": {
    title: bi("Morning or evening?", "Pagi atau malam?"),
    tip: bi(
      "Put the part of the day before the hour. 早上八点 is 8 am and 晚上八点 is 8 pm.",
      "Sebut pagi atau malam sebelum angkanya. 早上八点 berarti jam delapan pagi dan 晚上八点 jam delapan malam.",
    ),
  },
  "shopping-1": {
    title: bi("Buy something", "Membeli barang"),
    tip: bi(
      "Put the item after 买 and the amount before 钱. 我花五块钱买茶 means “I spend five yuan on tea.”",
      "Sebut barang setelah 买 dan jumlah uang sebelum 钱. 我花五块钱买茶 berarti “aku menghabiskan lima yuan untuk membeli teh”.",
    ),
  },
  "shopping-2": {
    title: bi("Ask the price", "Menanyakan harga"),
    tip: bi(
      "Point to the item and ask “这个多少钱？” Here 这个 means “this one” and 多少 asks for the amount.",
      "Tunjuk barangnya lalu tanya “这个多少钱？” Di sini 这个 berarti “yang ini” dan 多少 menanyakan jumlah.",
    ),
  },
  "shopping-3": {
    title: bi("Ask for a better price", "Menawar harga"),
    tip: bi(
      "贵 means expensive. To ask for a discount, try “可以便宜一点吗？” It means “Could you lower the price a little?”",
      "贵 berarti mahal. Untuk menawar dengan sopan, coba “可以便宜一点吗？” Artinya “boleh lebih murah sedikit?”",
    ),
  },
  "directions-1": {
    title: bi("Tell left from right", "Membedakan arah"),
    tip: bi(
      "For location, say 在左边 or 在右边. To give a turn, shorten 左边 to 左 in 往左转, meaning “turn left.”",
      "Gunakan 在左边 atau 在右边 untuk posisi. Untuk “belok kiri”, cukup pakai 左 dalam 往左转.",
    ),
  },
  "directions-2": {
    title: bi("Find the school", "Mencari lokasi sekolah"),
    tip: bi(
      "Find the school by asking “学校在哪里？” 哪里 goes right where the answer would go, as in 学校在前面.",
      "Tanyakan letak sekolah dengan “学校在哪里？” Ganti 哪里 dengan letaknya saat menjawab. 学校在前面 berarti “sekolah ada di depan”.",
    ),
  },
  "directions-3": {
    title: bi("Go to the bank", "Pergi ke bank"),
    tip: bi(
      "Say 去银行 for “go to the bank.” The character 行 in 银行 sounds like háng, with a rising tone.",
      "Untuk “pergi ke bank”, katakan 去银行. Huruf 行 dalam 银行 dibaca háng dengan nada naik.",
    ),
  },
  "routines-1": {
    title: bi("Study in the morning", "Belajar di pagi hari"),
    tip: bi(
      "To say you study after getting up, add 以后 to 起床, then name the next action. Try 我起床以后学习.",
      "Untuk mengatakan kamu belajar setelah bangun, tambahkan 以后 setelah 起床, lalu sebut kegiatan berikutnya. Coba 我起床以后学习.",
    ),
  },
  "routines-2": {
    title: bi("Describe your workday", "Rutinitas hari kerja"),
    tip: bi(
      "Put the time before each activity. 我白天工作，晚上睡觉 means “I work during the day and sleep at night.”",
      "Letakkan waktu sebelum tiap kegiatan. 我白天工作，晚上睡觉 berarti “aku bekerja pada siang hari dan tidur pada malam hari”.",
    ),
  },
  "routines-3": {
    title: bi("Share a daily habit", "Menceritakan kebiasaan"),
    tip: bi(
      "In 我每天都看书, 每天 tells how often you read. Adding 都 stresses that you do it every single day.",
      "每天 berarti setiap hari. Tambahan 都 dalam 我每天都看书 menegaskan kamu membaca tiap hari tanpa terlewat.",
    ),
  },
  "hobbies-1": {
    title: bi("Talk about music", "Mengobrol tentang musik"),
    tip: bi(
      "我喜欢音乐 means “I like music.” Add 听 before 音乐 in 我喜欢听音乐 to say you enjoy listening to it.",
      "我喜欢音乐 berarti “aku suka musik”. Sisipkan 听 sebelum 音乐 dalam 我喜欢听音乐 untuk mengatakan kamu suka mendengarkannya.",
    ),
  },
  "hobbies-2": {
    title: bi("Suggest an outing", "Mengajak teman pergi"),
    tip: bi(
      "Try 一起去游泳吧 for “Let's go swimming.” Swap 游泳 for 看电影 to suggest a movie instead.",
      "Ajak teman berenang dengan 一起去游泳吧. Ganti 游泳 dengan 看电影 untuk mengajaknya menonton film.",
    ),
  },
  "hobbies-3": {
    title: bi("Choose a sport", "Memilih olahraga"),
    tip: bi(
      "跑步 means running. 打球 covers games like basketball or tennis. If you mean football, say 踢足球.",
      "跑步 berarti berlari. 打球 bisa berarti bermain basket atau tenis. Kalau maksudmu bermain sepak bola, katakan 踢足球.",
    ),
  },
  "conversations-1": {
    title: bi("Exchange names", "Saling menanyakan nama"),
    tip: bi(
      "Ask “你叫什么名字？” When replying, say 我叫 followed directly by your name, as in 我叫安娜.",
      "Tanya nama dengan “你叫什么名字？” Saat menjawab, langsung sebut namamu setelah 我叫, misalnya 我叫安娜.",
    ),
  },
  "conversations-2": {
    title: bi("Talk about your studies", "Bercerita tentang studi"),
    tip: bi(
      "Separate who you are from what you study. 我是学生 means “I'm a student.” 我学中文 means “I study Chinese.”",
      "我是学生 memperkenalkanmu sebagai pelajar. 我学中文 menjelaskan bahwa kamu belajar bahasa Mandarin.",
    ),
  },
  "conversations-3": {
    title: bi("Languages you speak", "Bisa berbahasa apa?"),
    tip: bi(
      "Put 会 before 说 to talk about an ability. Ask “你会说中文吗？” A short reply is 会 or 不会.",
      "Letakkan 会 sebelum 说 untuk menyatakan kemampuan. Jika ditanya “你会说中文吗？” kamu bisa menjawab singkat dengan 会 atau 不会.",
    ),
  },
};
