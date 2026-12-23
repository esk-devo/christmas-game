/* Everything the game says, plus the code that packs a card into a link.
   Words with two forms are written {masculine|feminine}; %name is filled in later. */
const Post = (() => {
  'use strict';

  /* The optional "support the game" button. It stays hidden while number is empty.
     The number is visible to everyone who opens the game. */
  const SUPPORT = {
    number: '',                                                  // for example '01xxxxxxxxx'
    amount: 10,
    method: { ar: 'فودافون كاش أو إنستاباي', en: 'Vodafone Cash or InstaPay' },
  };

  const TEXT = {
    ar: {
      title: 'البطريق المرسال', otherLang: 'English', sound: 'الصوت', darkMode: 'الوضع الليلي',

      /* ---------- Playing ---------- */
      hint: 'الشباك متلّج. امسح{|ي}ه بإيدك وشوف{|ي} مين واقف برّه', melt: 'سيّح{|ي} التلج كله',
      progress: 'اتعلّق %n من %all',
      hello: 'أخيراً! معايا رسالة من %from', how: 'حرّك{|ي}ني يمين وشمال ولقّط{|ي} الزينة',
      good: ['على الشجرة على طول', 'حلوة دي!', 'إيدك خفيفة', 'كمّل{|ي} كمّل{|ي}'],
      slipper: ['شبشب؟! ماشي، هيتعلّق برضه', 'الفردة التانية! في أم متعصبة فوق', 'مش نفس المقاس حتى'],
      cool: ['محدش يكلمني، أنا نجم', 'النضارة دي مش من فراغ'],
      /* Things the sender likes or cannot stand, falling between the ornaments */
      thingHow: 'لقّط{|ي} المفضّل عند %from، واهرب{|ي} من الممنوع!',
      thing: ['%item! مفضّلات ولا ممنوعات؟', 'يا ترى %item عند %from: آه ولا لأ؟', 'بسرعة! %item.. نلقّط ولا نهرب؟'],
      likeCaught: ['صح! %item من مفضّلات %from', 'بالظبط! %item على الشجرة'],
      likeDropped: ['وقعت مننا! %item من مفضّلات %from', 'ياااه! %item من مفضّلات %from'],
      hateCaught: ['%item؟! من ممنوعات %from!', 'لأ لأ لأ! %item لأ!'],
      hateDropped: ['صح! %item من ممنوعات %from', 'هروب ممتاز من %item'],
      liked: 'مفضّلات', hated: 'ممنوعات',
      nightLines: ['مين طفى النور؟!', 'القمر طلع!', 'شششش.. ليل'], dayLines: ['صباح الخير!', 'النور رجع!', 'عيني! الشمس'],
      frozen: 'اتـ.. جمـ.. ـدت! هزّ{|ي}ني', thawed: 'الحمد لله، حسّيت برجلي',
      star: 'فاضل النجمة! المس{|ي}ها', starLabel: 'علّق{|ي} النجمة ونوّر{|ي} الشجرة',
      yes: 'أيوه', no: ['لأ', 'لأ..', 'متزحلق!', 'مش هتلحق{|ي}ني', 'لـ.. أ'],
      shattered: 'زرار «لأ» اتجمّد واتكسر. فاضل «أيوه».',
      scoreAll: '100%! حافظ{|ة} %from زي اسمك.',
      scoreSome: 'عارف{|ة} %from بنسبة %n%.',
      scoreLow: 'عارف{|ة} %from بنسبة %n%. محتاجين قعدة شاي سوا.',
      mate: 'زميلي جه ياخد الرد لـ%from',
      sendReply: 'ابعت{|ي} الرد على واتساب', copyReply: 'نسخ الرد', makeOwn: 'اعمل{|ي} واحدة لحد', again: 'نلعب تاني',
      copied: 'اتنسخ',

      /* ---------- The reply that goes back to the sender ---------- */
      replyHello: 'بطريقك وصل يا %from!', replyScore: 'طلعت عارف{|ة} الحاجات بتاعتك %n%.', replyMissed: 'وقعت في: %list.',
      replyYes: '%ask أيوه!',
      replyDodge: ['من أول مرة كمان.', 'بعد ما زرار «لأ» هرب مني مرة.', 'بعد ما زرار «لأ» هرب مني مرتين.', 'بعد ما زرار «لأ» هرب مني %n مرات.'],

      /* ---------- Quick play ---------- */
      soloHow: 'لقّط الزينة واهرب من الشبشب!',
      hit: ['آي! شبشب طاير', 'ده شبشب أمي، عارف صوته', 'في وشي؟!'],
      drop: ['وقعت!', 'دي كانت سهلة', 'كانت غالية على ماما'],
      full: ['الشجرة كملت! هات اللي بعدها', 'شجرة كمان؟ أنا بطريق مش جنايني'],
      worlds: ['الهرم المتلّج', 'ليلة الشفق', 'الخماسين', 'نوّة إسكندرية', 'بطريق في الفضاء', 'الدنيا الدهبية'],
      worldLines: ['', 'السما بتنوّر لوحدها!', 'تراب؟! ده أنا لسه مستحمي', 'نوّة! ونسيت الشمسية', 'أنا أول بطريق يوصل هنا', 'دهب؟! محدش يقول لماما'],
      nextWorld: 'فاضل %n نقطة على «%world»', lastWorld: 'وصلت لآخر الدنيا!',
      hud: 'النقط %n، فاضل %all محاولات',
      overTitle: '%n نقطة', overBest: 'أحسن رقم: %n', overRecord: 'رقم قياسي جديد!',
      overLines: ['البطريق لسه بيسخّن.', 'مش بطّال. الشبشب كسب المرة دي.', 'إيد خفيفة! الشبشب بيجري ورانا.', 'أسطورة. الشبشب نفسه بيسقّف.'],
      targetWon: 'التحدي اتكسر! كان %n.', targetLost: 'ناقص %n بس على كسر التحدي.',
      retry: 'كمان مرة', dare: 'تحدّي حد على واتساب', home: 'الرئيسية',
      dareText: 'جبت %n نقطة ووصلت «%world» قبل ما الشبشب يوصلي. مين يكسر الرقم؟',

      support: 'ادعم اللعبة بـ%n ج', supportTitle: 'كوباية شاي للبطريق؟',
      supportText: 'اللعبة مجانية وهتفضل كده. لو عجبتك، تقدر تحوّل %n ج على الرقم ده (%method):',
      copyNumber: 'نسخ الرقم', close: 'إغلاق',

      /* ---------- Making a card ---------- */
      play: 'العب دلوقتي', playTarget: 'قبول التحدي', send: 'رسالة لحد', homeTarget: 'وصلك تحدي: %n نقطة. نكسره؟',
      cardSays: 'البطريق هيقول:', shuffle: 'كلام تاني', customize: 'أكتب بنفسي',
      /* The WhatsApp message. %dare comes from the relationship, %things are the picked emoji in mixed order. */
      invite: [
        'يا %to، في بطريق متلّج واقف ورا شباكك 🐧❄️',
        'معاه رسالة مني، ومش راضي يسلّمها غير لما تثبت{|ي} إنك عارف{|ا}ني بجد.',
        '',
        'أنهي من دول بحبه، وأنهي بكرهه؟',
        '%things',
        '',
        '%dare',
      ],
      invitePhoto: 'وفي صورة لينا سوا مستخبية في الآخر 📸',
      inviteEnd: 'دقيقة لعب، بتفتح على طول من غير تحميل ولا تسجيل:\n%link\n\n- %from',
      stepSay: { home: 'نلعب ولا أوصّل رسالة لحد؟', who: 'من مين لمين؟ والباقي عليّا', likes: 'إيه 4 حاجات مفضّلة عندك؟', hates: 'قفلنا! و4 ممنوعات؟', message: 'وأقول إيه في الآخر؟', link: 'الشنطة جاهزة، أطير؟ آه صح، مبطيرش' },
      stepTitle: { home: 'البطريق المرسال', who: 'مين لمين؟', likes: 'المفضّلات', hates: 'الممنوعات', message: 'الرسالة', link: 'اللينك جاهز' },
      fromLabel: 'اسمك', toLabel: 'الرسالة لمين؟',
      genderLabel: 'بنت ولا ولد؟', girl: 'بنت', boy: 'ولد',
      relationLabel: 'إنتو إيه لبعض؟', love: 'حبايب', friends: 'صحاب', siblings: 'إخوات', family: 'أهل', any: 'حاجة تانية',
      likesHelp: 'دي اللي المفروض تتلقّط وسط اللعب.', hatesHelp: 'دي اللي المفروض نهرب منها. اللي يلقّطها يتجمّد.', errPicks: 'محتاجين 4 حاجات.', picked: '%n من %all',
      addPhoto: '📷 صورة ليكم سوا (اختياري)', removePhoto: 'شيل الصورة', photoBusy: 'بنحفظ الصورة..', photoAlt: 'صورتكم سوا',
      photoNote: 'هتظهر في آخر اللعبة. بتتحفظ 30 يوم، وأي حد معاه اللينك يقدر يشوفها.', errPhoto: 'الصورة دي منفعتش. نجرّب واحدة تانية؟',
      suggest: 'اقتراح',
      messageLabel: 'رسالتك', askLabel: 'السؤال الأخير', askHelp: 'إجابته أيوه أو لأ، وزرار «لأ» بيتزحلق.',
      next: 'التالي', back: 'رجوع', finish: 'اللينك',
      sendInvite: 'إرسال على واتساب', copyLink: 'نسخ الرسالة', preview: 'تجربة قبل الإرسال', linkLabel: 'لينك اللعبة',
      linkNote: 'الكلام كله جوه اللينك، يعني أي حد معاه اللينك يقدر يشوفه.',
      localNote: 'اللينك ده شغال على الجهاز ده بس. لازم اللعبة تترفع على استضافة عشان يفتح عند حد تاني.',
      errNames: 'ناقص اسم.', errGender: 'بنت ولا ولد؟ عشان كلام البطريق يطلع مظبوط.', errRelation: 'إنتو إيه لبعض؟ لازم اختيار.',
      errMessage: 'فين الرسالة؟', errAsk: 'فين السؤال الأخير؟',
      broken: 'اللينك ده وصل ناقص. محتاج يتبعت تاني.',
    },
    en: {
      title: 'The postal penguin', otherLang: 'عربي', sound: 'Sound', darkMode: 'Dark mode',

      hint: 'The window froze. Wipe it with your hand and see who is outside', melt: 'Melt all the ice',
      progress: '%n of %all hung',
      hello: 'Finally! I have a message from %from', how: 'Slide me left and right to catch the ornaments',
      good: ['Straight onto the tree', 'Ooh, nice one!', 'Good hands', 'Keep going'],
      slipper: ['A flip-flop?! Fine, it goes up too', 'The other one! Somebody’s mum is angry up there', 'They are not even the same size'],
      cool: ['No photos please, I am a star', 'I earned these sunglasses'],
      thingHow: 'Catch what %from likes, dodge what %from can’t stand!',
      thing: ['%item! Like or dislike?', '%item: is that a yes from %from?', 'Quick! %item.. catch or dodge?'],
      likeCaught: ['Correct! %from likes %item', 'Exactly! %item, onto the tree'],
      likeDropped: ['Dropped it! %from likes %item', 'Oh no! %item is a favourite of %from'],
      hateCaught: ['%item?! %from can’t stand that!', 'No no no! Not %item!'],
      hateDropped: ['Correct! %from can’t stand %item', 'Nicely dodged: %item'],
      liked: 'favourite', hated: 'can’t stand',
      nightLines: ['Who turned off the light?!', 'Hello, moon!', 'Shh.. night time'], dayLines: ['Good morning!', 'The light is back!', 'My eyes! The sun'],
      frozen: 'F-f-frozen! Shake me', thawed: 'Phew, I can feel my feet',
      star: 'Only the star is left! Tap it', starLabel: 'Place the star and light the tree',
      yes: 'Yes', no: ['No', 'No..', 'Slippery!', 'Too slow', 'N-n-no'],
      shattered: 'The No button froze and broke. Only Yes is left.',
      scoreAll: '100%! You know %from by heart.',
      scoreSome: 'You know %from %n%.',
      scoreLow: 'You know %from %n%. Time for a long cup of tea together.',
      mate: 'My colleague is here to carry your reply to %from',
      sendReply: 'Send the reply on WhatsApp', copyReply: 'Copy the reply', makeOwn: 'Make one for someone', again: 'Play again',
      copied: 'Copied',

      replyHello: 'Your penguin arrived, %from!', replyScore: 'I know you %n%.', replyMissed: 'I got these wrong: %list.',
      replyYes: '%ask Yes!',
      replyDodge: ['On the first try, too.', 'After the No button ran away once.', 'After the No button ran away twice.', 'After the No button ran away %n times.'],

      soloHow: 'Catch the ornaments, dodge the flip-flops!',
      hit: ['Ouch! Flying flip-flop', 'That is my mum’s, I know the sound', 'In the face?!'],
      drop: ['Dropped it!', 'That was an easy one', 'Mum loved that one'],
      full: ['Tree done! Bring the next one', 'Another tree? I am a penguin, not a gardener'],
      worlds: ['Frozen pyramids', 'Northern lights', 'Sandstorm', 'Alexandria storm', 'Penguin in space', 'The golden world'],
      worldLines: ['', 'The sky is glowing by itself!', 'Dust?! I just had a bath', 'A storm! And no umbrella', 'First penguin to get here', 'Gold?! Nobody tell mum'],
      nextWorld: '%n points to “%world”', lastWorld: 'You reached the last world!',
      hud: 'Score %n, %all lives left',
      overTitle: '%n points', overBest: 'Best: %n', overRecord: 'New record!',
      overLines: ['The penguin was just warming up.', 'Not bad. The flip-flop won this time.', 'Quick hands! The flip-flop is chasing us.', 'Legend. Even the flip-flop is clapping.'],
      targetWon: 'Challenge beaten! It was %n.', targetLost: 'Only %n short of the challenge.',
      retry: 'One more go', dare: 'Challenge someone on WhatsApp', home: 'Home',
      dareText: 'I got %n points and reached “%world” before the flip-flop got me. Who can beat that?',

      support: 'Support the game: EGP %n', supportTitle: 'A cup of tea for the penguin?',
      supportText: 'The game is free and stays free. If you liked it, you can send EGP %n to this number (%method):',
      copyNumber: 'Copy the number', close: 'Close',

      play: 'Play now', playTarget: 'Accept the challenge', send: 'Message someone', homeTarget: 'You have been challenged: %n points. Shall we?',
      cardSays: 'The penguin will say:', shuffle: 'Something else', customize: 'Write my own',
      invite: [
        '%to, there is a frozen penguin outside your window 🐧❄️',
        'It has a message from me, but it will not hand it over until you prove you really know me.',
        '',
        'Which of these do I love, and which can I not stand?',
        '%things',
        '',
        '%dare',
      ],
      invitePhoto: 'And there is a photo of us hidden at the end 📸',
      inviteEnd: 'One minute to play, opens right away, nothing to install or sign up for:\n%link\n\n- %from',
      stepSay: { home: 'Shall we play, or do I deliver a message?', who: 'From who, to who? I will do the rest', likes: 'Which 4 things do you love?', hates: 'Locked! And 4 you can’t stand?', message: 'And what do I say at the end?', link: 'Time to fly! Oh, I can’t' },
      stepTitle: { home: 'The postal penguin', who: 'Who is it for?', likes: 'Things you love', hates: 'Things you can’t stand', message: 'The message', link: 'Your link is ready' },
      fromLabel: 'Your name', toLabel: 'Who is it for?',
      genderLabel: 'Girl or boy?', girl: 'Girl', boy: 'Boy',
      relationLabel: 'What are you two?', love: 'In love', friends: 'Friends', siblings: 'Siblings', family: 'Family', any: 'Something else',
      likesHelp: 'These should be caught during the game.', hatesHelp: 'These should be dodged. Catching one freezes the penguin.', errPicks: 'Four things are needed.', picked: '%n of %all',
      addPhoto: '📷 A photo of you two (optional)', removePhoto: 'Remove photo', photoBusy: 'Saving the photo..', photoAlt: 'The two of you',
      photoNote: 'It appears at the end of the game. It is kept for 30 days, and anyone with the link can see it.', errPhoto: 'That photo did not work. Try another one?',
      suggest: 'Suggest',
      messageLabel: 'Your message', askLabel: 'The last question', askHelp: 'Answered with yes or no, and the No button is slippery.',
      next: 'Next', back: 'Back', finish: 'Get the link',
      sendInvite: 'Send on WhatsApp', copyLink: 'Copy the message', preview: 'Try it first', linkLabel: 'Game link',
      linkNote: 'Everything you wrote is inside the link, so anyone who has the link can read it.',
      localNote: 'This link only works on this device. The game has to be hosted online before anyone else can open it.',
      errNames: 'A name is missing.', errGender: 'Girl or boy? The Arabic version needs it to talk properly.', errRelation: 'Pick what you two are.',
      errMessage: 'The message is missing.', errAsk: 'The last question is missing.',
      broken: 'This link arrived incomplete. It needs to be sent again.',
    },
  };

  /* What changes with the relationship. To add one: add it here in both languages,
     add its name to TEXT, and append its key to RELATIONS.
     Links store a ready-made line by its position: add new asks and messages at the end, and never move or edit old ones. */
  const RELATIONS = ['love', 'friends', 'siblings', 'family', 'any'];
  const RELATION_TEXT = {
    ar: {
      love: {
        greeting: 'يا حبيب{ي|تي}',
        dare: 'اللي بيحب بجد بيجيبها 100% 😏',
        asks: ['هتفضل{|ي} تحب{|ي}ني السنة الجاية كمان؟', 'نتجوز؟', 'وحشتك؟', 'الخروجة الجاية على مزاجي؟'],
        messages: ['وجودك هو الدفا اللي في أيامي، حتى لو الهرم نفسه تلّج.', 'لو الدنيا كلها تلّجت، كفاية عليا إيدك.', 'كل يوم معاك{|ي} أحلى من اللي قبله، وده مش كلام بطاريق.'],
      },
      friends: {
        greeting: 'يا صاحب{ي|تي}',
        dare: 'اللي يجيب أقل من 50% العشا عليه 😏',
        asks: ['هتفضل{|ي} مستحمل{|ا}ني السنة الجاية كمان؟', 'العشا الجاي على حسابك؟', 'أنا رقم واحد في صحابك؟', 'معترف{|ة} إني كنت صح؟'],
        messages: ['الدنيا برد بس صحبتك مدفّياها. ومتتعوّد{|ي}ش على الكلام ده.', 'لو الهرم تلّج ووقع، هتلاقيني جنبك بصوّر وبضحك.', 'شكراً إنك مستحمل{|ة} كل ده. المرتب مش هيزيد.'],
      },
      siblings: {
        greeting: 'يا {أخويا|أختي}',
        dare: 'لو وقعت{|ي} في حاجة، الريموت معايا أسبوع 😏',
        asks: ['هتبطّل{|ي} تاخد{|ي} حاجتي؟', 'الريموت معايا النهارده؟', 'ماما بتحبني أكتر؟', 'هتعمل{|ي}لي شاي؟'],
        messages: ['بنتخانق كل يوم، بس محدش غيري يزعّلك.', 'لو الهرم تلّج، هقول لماما إن إنت{|ي} السبب.', 'شكراً إنك موجود{|ة}. بس رجّع{|ي} الشاحن.'],
      },
      family: {
        greeting: 'يا غالي{|ة}',
        dare: 'محدش هيجيبها 100% غيرك{|ي} ❤️',
        asks: ['هتفضل{|ي} تدعيلي؟', 'هناكل محشي الجمعة الجاية؟', 'وحشتك؟', 'أنا رقم واحد عندك؟'],
        messages: ['البيت دفا عشان إنت{|ي} فيه، حتى لو الهرم نفسه تلّج.', 'شكراً على كل مرة قلت{|ي}لي فيها «البس تقيل».', 'مهما الدنيا بردت، لمّتنا بتدفّيها.'],
      },
      any: {
        greeting: 'العزيز{|ة}',
        dare: 'كل غلطة بتجمّد البطريق أكتر 🧊',
        asks: ['نتقابل قريب؟', 'القهوة الجاية على حسابك؟', 'الهدية وصلت لقلبك؟', 'البطريق شاطر؟'],
        messages: ['الدنيا برد، فقلت أبعت بطريق يطمّن عليك{|ي}.', 'كلمة صغيرة من ورا الشباك: وجودك فارق.', 'لو الهرم نفسه تلّج، برضه هفتكرك.'],
      },
    },
    en: {
      love: {
        greeting: 'My love,',
        dare: 'True love scores 100% 😏',
        asks: ['Will you still love me next year too?', 'Marry me?', 'Did you miss me?', 'Do I pick our next date?'],
        messages: ['You are the warm part of my days, even if the pyramids themselves freeze over.', 'If the whole world froze, your hand would be enough.', 'Every day with you beats the one before, and that is not just penguin talk.'],
      },
      friends: {
        greeting: 'My friend,',
        dare: 'Under 50% and dinner is on you 😏',
        asks: ['Will you still put up with me next year?', 'Is the next dinner on you?', 'Am I your best friend?', 'Do you admit I was right?'],
        messages: ['It is cold out, but you make it warmer. Do not get used to me saying that.', 'If the pyramids freeze and fall over, I will be next to you, filming and laughing.', 'Thank you for putting up with all this. There is no raise coming.'],
      },
      siblings: {
        greeting: 'Dear {brother|sister},',
        dare: 'One mistake and I get the remote for a week 😏',
        asks: ['Will you stop taking my things?', 'Do I get the remote today?', 'Am I mum’s favourite?', 'Will you make me tea?'],
        messages: ['We fight every day, but nobody else gets to upset you.', 'If the pyramids freeze, I am telling mum it was you.', 'Thank you for being here. Now give my charger back.'],
      },
      family: {
        greeting: 'My dear,',
        dare: 'Nobody but you can get 100% ❤️',
        asks: ['Will you keep me in your prayers?', 'Are we eating together on Friday?', 'Did you miss me?', 'Am I your favourite?'],
        messages: ['Home is warm because you are in it, even if the pyramids freeze.', 'Thank you for every time you told me to dress warm.', 'However cold it gets, being together warms it up.'],
      },
      any: {
        greeting: 'Dear',
        dare: 'Every mistake freezes the penguin a bit more 🧊',
        asks: ['Shall we meet soon?', 'Is the next coffee on you?', 'Did this make you smile?', 'Did the penguin do well?'],
        messages: ['It is cold out, so I sent a penguin to check on you.', 'A small word from behind the window: you matter.', 'Even if the pyramids freeze, I will still think of you.'],
      },
    },
  };

  /* Things to like or dislike. Links store their position here, so add new ones at the end (36 at most). */
  const THINGS = [
    { emoji: '☕', ar: 'القهوة', en: 'Coffee' }, { emoji: '🍵', ar: 'الشاي', en: 'Tea' },
    { emoji: '🍕', ar: 'البيتزا', en: 'Pizza' }, { emoji: '🍔', ar: 'البرجر', en: 'Burgers' },
    { emoji: '🐟', ar: 'السمك', en: 'Fish' }, { emoji: '🍫', ar: 'الشوكولاتة', en: 'Chocolate' },
    { emoji: '🍦', ar: 'الآيس كريم', en: 'Ice cream' }, { emoji: '🥭', ar: 'المانجا', en: 'Mango' },
    { emoji: '🌶️', ar: 'الشطة', en: 'Hot chilli' }, { emoji: '🧅', ar: 'البصل', en: 'Onions' },
    { emoji: '🐱', ar: 'القطط', en: 'Cats' }, { emoji: '🐶', ar: 'الكلاب', en: 'Dogs' },
    { emoji: '🌊', ar: 'البحر', en: 'The sea' }, { emoji: '⚽', ar: 'الكورة', en: 'Football' },
    { emoji: '😴', ar: 'النوم', en: 'Sleeping' }, { emoji: '⏰', ar: 'الصحيان بدري', en: 'Waking up early' },
    { emoji: '🎬', ar: 'الأفلام', en: 'Films' }, { emoji: '🎵', ar: 'الأغاني', en: 'Music' },
    { emoji: '📚', ar: 'المذاكرة', en: 'Studying' }, { emoji: '💪', ar: 'الجيم', en: 'The gym' },
    { emoji: '🎮', ar: 'الجيمز', en: 'Video games' }, { emoji: '✈️', ar: 'السفر', en: 'Travelling' },
    { emoji: '🚗', ar: 'الزحمة', en: 'Traffic' }, { emoji: '📞', ar: 'المكالمات', en: 'Phone calls' },
  ];
  const PICKS = 4;                                             // how many to like, and how many to dislike
  const thingId = index => index.toString(36);
  const thing = id => THINGS[parseInt(id, 36)];

  const words = (lang, relation) => ({ ...TEXT[lang], ...RELATION_TEXT[lang][relation] });

  // The gender form is chosen first, so braces typed by a person are never touched
  const fill = (text, gender, values = {}) => text
    .replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => gender === 'f' ? f : m)
    .replace(/%(\w+)/g, (_, key) => values[key] ?? '');

  // The ready-made lines of a relationship, for example readyLines(card, 'asks')
  const readyLines = ({ lang, relation, gender }, list) => RELATION_TEXT[lang][relation][list].map(line => fill(line, gender));

  /* =====================================================================
     The card travels inside the link, after the #, so its words never reach a server
     ===================================================================== */
  const LIMIT = { name: 20, message: 200, ask: 80 };
  const SEPARATOR = '\u001f', PREFIX = '#m=', END = 'z';     // END shows that the link was not cut short
  const clean = (text, max) => String(text).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);

  // One byte for each Latin or Arabic letter keeps links about half as long as UTF-8 would
  function pack(text) {
    let out = '';
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      if (c < 0x80) out += text[i];
      else if (c >= 0x600 && c < 0x660) out += String.fromCharCode(c - 0x600 + 0x80);
      else out += String.fromCharCode(0xe0, c >> 8, c & 255);
    }
    return btoa(out).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function unpack(code) {
    const raw = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    let out = '';
    for (let i = 0; i < raw.length; i++) {
      const c = raw.charCodeAt(i);
      if (c < 0x80) out += raw[i];
      else if (c < 0xe0) out += String.fromCharCode(c - 0x80 + 0x600);
      else { out += String.fromCharCode(raw.charCodeAt(i + 1) << 8 | raw.charCodeAt(i + 2)); i += 2; }
    }
    return out;
  }

  /* The fields: a head (version, language, relationship, gender, likes, hates), both names, message, last question, photo.
     A ready-made line is stored as its position and a typed one as "=text", which keeps most links short. */
  function toHash(card) {
    const line = (list, text) => { const at = readyLines(card, list).indexOf(text); return at < 0 ? `=${text}` : at; };
    const head = `3${card.lang[0]}${RELATIONS.indexOf(card.relation)}${card.gender}${card.likes}${card.hates}`;
    return PREFIX + pack([head, card.from, card.to, line('messages', card.message), line('asks', card.ask), card.photo || ''].join(SEPARATOR)) + END;
  }

  function readFields(fields) {
    if (fields[0] === '2') {                                   // links sent before December 24, 2026
      const [, lang, relation, gender, from, to, message, ask, likes, hates] = fields;
      return { lang, relation, gender, from, to, message, ask, likes, hates, photo: '' };
    }
    const [head, from, to, message, ask, photo] = fields;
    if (head[0] !== '3') return null;
    const card = { lang: { a: 'ar', e: 'en' }[head[1]], relation: RELATIONS[head[2]], gender: head[3], from, to, photo };
    const picks = head.slice(4), line = (list, text) => text[0] === '=' ? text.slice(1) : readyLines(card, list)[text];
    return { ...card, likes: picks.slice(0, picks.length / 2), hates: picks.slice(picks.length / 2), message: line('messages', message), ask: line('asks', ask) };
  }

  // Returns the card, or null when the link is missing, damaged or cut short
  function fromHash(hash) {
    if (!hash.startsWith(PREFIX) || !hash.endsWith(END)) return null;
    try {
      const card = readFields(unpack(hash.slice(PREFIX.length, -END.length)).split(SEPARATOR));
      if (!TEXT[card.lang] || !RELATIONS.includes(card.relation) || !['m', 'f'].includes(card.gender)) return null;
      const picks = [...card.likes, ...card.hates];
      if (!card.likes || card.likes.length !== card.hates.length || picks.length > PICKS * 2 || new Set(picks).size !== picks.length || !picks.every(thing)) return null;
      if (card.photo && !isPhoto(card.photo)) return null;
      for (const [name, max] of [['from', 'name'], ['to', 'name'], ['message', 'message'], ['ask', 'ask']]) {
        card[name] = clean(card[name] ?? '', LIMIT[max]);
        if (!card[name]) return null;
      }
      return card;
    } catch { return null; }
  }

  // Photos live on the server (api/photo.js), the link only carries their id
  const PHOTOS = 'api/photo';
  const isPhoto = id => /^[\w-]{12}$/.test(id);
  const photoUrl = id => `${PHOTOS}?id=${id}`;

  function toInvite(card, link) {
    const t = words(card.lang, card.relation), emoji = [...card.likes, ...card.hates].sort().map(id => thing(id).emoji).join(' ');
    return [...t.invite, ...(card.photo ? [t.invitePhoto] : []), t.inviteEnd]
      .map(line => fill(line, card.gender, { ...card, link, things: emoji, dare: fill(t.dare, card.gender) })).join('\n');
  }

  // A quick-play challenge only carries the score to beat and the language
  const toChallenge = (score, lang) => `#c=${score}-${lang}`;
  function fromChallenge(hash) {
    const [, score, lang] = hash.match(/^#c=([1-9]\d{0,4})-(ar|en)$/) || [];
    return score ? { score: Number(score), lang } : null;
  }

  // Not wa.me: it turns emoji into question marks on the way
  const whatsapp = text => `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* older browser or no permission */ }
    const box = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(box); box.select();
    const done = document.execCommand('copy');
    box.remove();
    return done;
  }

  return { SUPPORT, TEXT, RELATION_TEXT, RELATIONS, THINGS, PICKS, LIMIT, words, fill, readyLines, clean, thing, thingId, PHOTOS, isPhoto, photoUrl, toHash, fromHash, toInvite, toChallenge, fromChallenge, whatsapp, copy };
})();
