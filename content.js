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
      title: 'البطريق المرسال', otherLang: 'English', sound: 'الصوت',

      /* ---------- Playing ---------- */
      hint: 'الشباك متلّج. امسح{|ي}ه بإيدك وشوف{|ي} مين واقف برّه', melt: 'سيّح{|ي} التلج كله',
      progress: 'اتعلّق %n من %all',
      hello: 'أخيراً! معايا رسالة من %from', how: 'حرّك{|ي}ني يمين وشمال ولقّط{|ي} الزينة',
      good: ['على الشجرة على طول', 'حلوة دي!', 'إيدك خفيفة', 'كمّل{|ي} كمّل{|ي}'],
      slipper: ['شبشب؟! ماشي، هيتعلّق برضه', 'الفردة التانية! في أم متعصبة فوق', 'مش نفس المقاس حتى'],
      cool: ['محدش يكلمني، أنا نجم', 'النضارة دي مش من فراغ'],
      letter: 'ده جواب من %from! الحق{|ي}ه',
      right: ['صح! الذاكرة شغالة', 'صح! دي سهلة عليك{|ي}', 'صح! على الشجرة'],
      wrong: ['غلط! الجو تلّج فجأة', 'لأ مش دي! حاسس بسقعة', 'غلط! رجلي بتتجمّد'],
      frozen: 'اتـ.. جمـ.. ـدت! هزّ{|ي}ني', thawed: 'الحمد لله، حسّيت برجلي',
      star: 'فاضل النجمة! المس{|ي}ها', starLabel: 'علّق{|ي} النجمة ونوّر{|ي} الشجرة',
      yes: 'أيوه', no: ['لأ', 'لأ..', 'متزحلق!', 'مش هتلحق{|ي}ني', 'لـ.. أ'],
      shattered: 'زرار «لأ» اتجمّد واتكسر. فاضل «أيوه».',
      scoreAll: 'كله صح! الذاكرة مش متلّجة خالص.',
      scoreSome: 'عرفت{|ي} %n من %all. الباقي لسه متجمّد على الشجرة.',
      scoreNone: 'ولا إجابة صح! بس قلت{|ي} أيوه، وده المهم.',
      pickedSelf: ['اعتراف رسمي! اتسجّل', 'الصراحة راحة', 'كنت حاسس والله'],
      pickedSender: ['الكلام ده هيوصل لـ%from!', 'هههه هقول لـ%from', 'اتكتب في المحضر'],
      scoreTold: 'الاعترافات في الشنطة، وفي السكة لـ%from.',
      mate: 'زميلي جه ياخد الرد لـ%from',
      sendReply: 'ابعت{|ي} الرد على واتساب', copyReply: 'نسخ الرد', makeOwn: 'اعمل{|ي} واحدة لحد', again: 'نلعب تاني',
      copied: 'اتنسخ',

      /* ---------- The reply that goes back to the sender ---------- */
      replyHello: 'بطريقك وصل يا %from!', replyScore: 'عرفت %n من %all.', replyMissed: 'وقعت في: %list',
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
      invite: 'في بطريق واقف ورا شباكك ومعاه رسالة من %from. امسح{|ي} التلج وشوف{|ي} معاه إيه:',
      stepSay: { home: 'نلعب ولا أوصّل رسالة لحد؟', who: 'من مين لمين؟ والباقي عليّا', questions: 'أسئلة عنكم إنتو الاتنين بس', message: 'وأقول إيه في الآخر؟', link: 'الشنطة جاهزة، أطير؟ آه صح، مبطيرش' },
      stepTitle: { home: 'البطريق المرسال', who: 'مين لمين؟', questions: 'فاكرين بعض؟', message: 'الرسالة', link: 'اللينك جاهز' },
      fromLabel: 'اسمك', toLabel: 'الرسالة لمين؟',
      genderLabel: 'بنت ولا ولد؟', girl: 'بنت', boy: 'ولد',
      relationLabel: 'إنتو إيه لبعض؟', love: 'حبايب', friends: 'صحاب', siblings: 'إخوات', family: 'أهل', any: 'حاجة تانية',
      questionsHelp: 'الإجابة الغلط بتجمّد البطريق. أي سؤال فاضي البطريق هيسأل مكانه من عنده.',
      questionLabel: ['السؤال الأول', 'السؤال التاني', 'السؤال التالت'], rightLabel: 'الإجابة الصح', wrongLabel: 'إجابة غلط',
      suggest: 'اقتراح',
      messageLabel: 'رسالتك', askLabel: 'السؤال الأخير', askHelp: 'إجابته أيوه أو لأ، وزرار «لأ» بيتزحلق.',
      next: 'التالي', back: 'رجوع', finish: 'اللينك',
      sendInvite: 'إرسال على واتساب', copyLink: 'نسخ اللينك', preview: 'تجربة قبل الإرسال', linkLabel: 'لينك اللعبة',
      linkNote: 'الكلام كله جوه اللينك، يعني أي حد معاه اللينك يقدر يشوفه.',
      localNote: 'اللينك ده شغال على الجهاز ده بس. لازم اللعبة تترفع على استضافة عشان يفتح عند حد تاني.',
      errNames: 'ناقص اسم.', errGender: 'بنت ولا ولد؟ عشان كلام البطريق يطلع مظبوط.', errRelation: 'إنتو إيه لبعض؟ لازم اختيار.',
      errPartial: 'السؤال ده ناقص: محتاج إجابة صح وإجابة غلط.', errSame: 'الإجابتين زي بعض.',
      errMessage: 'فين الرسالة؟', errAsk: 'فين السؤال الأخير؟',
      broken: 'اللينك ده وصل ناقص. محتاج يتبعت تاني.',
    },
    en: {
      title: 'The postal penguin', otherLang: 'عربي', sound: 'Sound',

      hint: 'The window froze. Wipe it with your hand and see who is outside', melt: 'Melt all the ice',
      progress: '%n of %all hung',
      hello: 'Finally! I have a message from %from', how: 'Slide me left and right to catch the ornaments',
      good: ['Straight onto the tree', 'Ooh, nice one!', 'Good hands', 'Keep going'],
      slipper: ['A flip-flop?! Fine, it goes up too', 'The other one! Somebody’s mum is angry up there', 'They are not even the same size'],
      cool: ['No photos please, I am a star', 'I earned these sunglasses'],
      letter: 'A letter from %from! Catch it',
      right: ['Correct! Good memory', 'Correct! Too easy for you', 'Correct! Up it goes'],
      wrong: ['Wrong! It just got colder', 'Not that one! I feel a chill', 'Wrong! My feet are freezing'],
      frozen: 'F-f-frozen! Shake me', thawed: 'Phew, I can feel my feet',
      star: 'Only the star is left! Tap it', starLabel: 'Place the star and light the tree',
      yes: 'Yes', no: ['No', 'No..', 'Slippery!', 'Too slow', 'N-n-no'],
      shattered: 'The No button froze and broke. Only Yes is left.',
      scoreAll: 'All correct! Nothing frozen about that memory.',
      scoreSome: 'You knew %n of %all. The rest are still frozen on the tree.',
      scoreNone: 'Not one correct! But you said yes, and that is what counts.',
      pickedSelf: ['An official confession! Noted', 'Honesty feels good', 'I had a feeling'],
      pickedSender: ['%from is going to hear about this!', 'Ha! I am telling %from', 'That goes on the record'],
      scoreTold: 'Your confessions are in the bag, on their way to %from.',
      mate: 'My colleague is here to carry your reply to %from',
      sendReply: 'Send the reply on WhatsApp', copyReply: 'Copy the reply', makeOwn: 'Make one for someone', again: 'Play again',
      copied: 'Copied',

      replyHello: 'Your penguin arrived, %from!', replyScore: 'I knew %n of %all.', replyMissed: 'I missed: %list',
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
      invite: 'A penguin is standing outside your window with a message from %from. Wipe the ice and see what it says:',
      stepSay: { home: 'Shall we play, or do I deliver a message?', who: 'From who, to who? I will do the rest', questions: 'Questions only the two of you can answer', message: 'And what do I say at the end?', link: 'Bag packed, ready to fly. Oh wait, I can’t' },
      stepTitle: { home: 'The postal penguin', who: 'Who is it for?', questions: 'Remember this?', message: 'The message', link: 'Your link is ready' },
      fromLabel: 'Your name', toLabel: 'Who is it for?',
      genderLabel: 'Girl or boy?', girl: 'Girl', boy: 'Boy',
      relationLabel: 'What are you two?', love: 'In love', friends: 'Friends', siblings: 'Siblings', family: 'Family', any: 'Something else',
      questionsHelp: 'A wrong answer freezes the penguin. Leave one empty and the penguin asks its own.',
      questionLabel: ['First question', 'Second question', 'Third question'], rightLabel: 'Correct answer', wrongLabel: 'Wrong answer',
      suggest: 'Suggest',
      messageLabel: 'Your message', askLabel: 'The last question', askHelp: 'Answered with yes or no, and the No button is slippery.',
      next: 'Next', back: 'Back', finish: 'Get the link',
      sendInvite: 'Send on WhatsApp', copyLink: 'Copy the link', preview: 'Try it first', linkLabel: 'Game link',
      linkNote: 'Everything you wrote is inside the link, so anyone who has the link can read it.',
      localNote: 'This link only works on this device. The game has to be hosted online before anyone else can open it.',
      errNames: 'A name is missing.', errGender: 'Girl or boy? The Arabic version needs it to talk properly.', errRelation: 'Pick what you two are.',
      errPartial: 'This one needs a correct answer and a wrong answer.', errSame: 'Both answers are the same.',
      errMessage: 'The message is missing.', errAsk: 'The last question is missing.',
      broken: 'This link arrived incomplete. It needs to be sent again.',
    },
  };

  /* What changes with the relationship. To add one: add it here in both languages,
     add its name to TEXT, a radio button in index.html, and append its key to RELATIONS. */
  const RELATIONS = ['love', 'friends', 'siblings', 'family', 'any'];
  const RELATION_TEXT = {
    ar: {
      love: {
        greeting: 'يا حبيب{ي|تي}',
        asks: ['هتفضل{|ي} تحب{|ي}ني السنة الجاية كمان؟', 'نتجوز؟', 'وحشتك؟', 'الخروجة الجاية على مزاجي؟'],
        messages: ['وجودك هو الدفا اللي في أيامي، حتى لو الهرم نفسه تلّج.', 'لو الدنيا كلها تلّجت، كفاية عليا إيدك.', 'كل يوم معاك{|ي} أحلى من اللي قبله، وده مش كلام بطاريق.'],
        who: ['مين فينا بيزعل الأول؟', 'مين فينا بيصالح الأول؟', 'مين فينا قال «بحبك» الأول؟', 'مين فينا بيغير أكتر؟', 'مين فينا بينام في نص المكالمة؟', 'مين فينا بيختار المطعم وبيندم؟'],
        questions: ['أول خروجة لينا كانت فين؟', 'مين فينا قال «بحبك» الأول؟', 'إيه أكتر أكلة بحبها؟', 'إيه أول حاجة لفتت نظري فيك{|ي}؟', 'مين فينا بيصالح الأول؟', 'أغنيتنا إيه؟'],
      },
      friends: {
        greeting: 'يا صاحب{ي|تي}',
        asks: ['هتفضل{|ي} مستحمل{|ا}ني السنة الجاية كمان؟', 'العشا الجاي على حسابك؟', 'أنا رقم واحد في صحابك؟', 'معترف{|ة} إني كنت صح؟'],
        messages: ['الدنيا برد بس صحبتك مدفّياها. ومتتعوّد{|ي}ش على الكلام ده.', 'لو الهرم تلّج ووقع، هتلاقيني جنبك بصوّر وبضحك.', 'شكراً إنك مستحمل{|ة} كل ده. المرتب مش هيزيد.'],
        who: ['مين فينا بيقول «في السكة» من السرير؟', 'مين فينا عليه فلوس للتاني؟', 'مين فينا بيرد بعد يومين؟', 'مين فينا هيتوه لو الخريطة قفلت؟', 'مين فينا بياكل من طبق التاني؟', 'مين فينا هيتقفش الأول لو سرقنا بنك؟'],
        questions: ['اتعرفنا على بعض فين؟', 'مين فينا بيتأخر دايماً؟', 'إيه أكتر حاجة بتعصّبني؟', 'مين فينا عليه فلوس للتاني؟', 'إيه أكتر أكلة بطلبها؟', 'مين فينا بيرد على الرسايل بعد يومين؟'],
      },
      siblings: {
        greeting: 'يا {أخويا|أختي}',
        asks: ['هتبطّل{|ي} تاخد{|ي} حاجتي؟', 'الريموت معايا النهارده؟', 'ماما بتحبني أكتر؟', 'هتعمل{|ي}لي شاي؟'],
        messages: ['بنتخانق كل يوم، بس محدش غيري يزعّلك.', 'لو الهرم تلّج، هقول لماما إن إنت{|ي} السبب.', 'شكراً إنك موجود{|ة}. بس رجّع{|ي} الشاحن.'],
        who: ['مين فينا كسرها وسكت؟', 'مين فينا بياخد الشاحن ومبيرجعوش؟', 'مين فينا ماما بتزعقله أكتر؟', 'مين فينا بينام للضهر؟', 'مين فينا بيخلّص التلاجة؟', 'مين فينا بيعمل نفسه نايم وقت المشاوير؟'],
        questions: ['مين فينا كسرها وسكت؟', 'ماما بتنادي مين فينا الأول؟', 'كنت بخبّي الحلويات فين؟', 'مين فينا بينام للضهر؟', 'كنا بنتخانق على إيه وإحنا صغيرين؟', 'إيه الأكلة اللي بهرب منها؟'],
      },
      family: {
        greeting: 'يا غالي{|ة}',
        asks: ['هتفضل{|ي} تدعيلي؟', 'هناكل محشي الجمعة الجاية؟', 'وحشتك؟', 'أنا رقم واحد عندك؟'],
        messages: ['البيت دفا عشان إنت{|ي} فيه، حتى لو الهرم نفسه تلّج.', 'شكراً على كل مرة قلت{|ي}لي فيها «البس تقيل».', 'مهما الدنيا بردت، لمّتنا بتدفّيها.'],
        who: ['مين فينا بيقول «البس تقيل» أكتر؟', 'مين فينا بينام قدام التلفزيون؟', 'مين فينا بياكل آخر حتة بسبوسة؟', 'مين فينا بيدوّر على النضارة وهي على راسه؟', 'مين فينا بيبعت صباح الخير بالورد؟', 'مين فينا صوته أعلى في التليفون؟'],
        questions: ['إيه أكلتي المفضلة من إيدين البيت؟', 'كان نفسي أطلع إيه زمان؟', 'مين في البيت بيقول «البس تقيل»؟', 'فاكرين أول مصيف كان فين؟', 'إيه أكتر حاجة كنت بعيّط عليها؟', 'مين بينام قدام التلفزيون؟'],
      },
      any: {
        greeting: 'العزيز{|ة}',
        asks: ['نتقابل قريب؟', 'القهوة الجاية على حسابك؟', 'الهدية وصلت لقلبك؟', 'البطريق شاطر؟'],
        messages: ['الدنيا برد، فقلت أبعت بطريق يطمّن عليك{|ي}.', 'كلمة صغيرة من ورا الشباك: وجودك فارق.', 'لو الهرم نفسه تلّج، برضه هفتكرك.'],
        who: ['مين فينا هيتجمّد الأول لو التلج نزل بجد؟', 'مين فينا بيتأخر أكتر؟', 'مين فينا بيضحك في الوقت الغلط؟', 'مين فينا بيشرب قهوة أكتر؟', 'مين فينا هيصوّر الأول لو الهرم تلّج؟', 'مين فينا بينسى أكتر؟'],
        questions: ['اتقابلنا أول مرة فين؟', 'شاي ولا قهوة: أنا بحب إيه؟', 'إيه أكتر كلمة بقولها؟', 'بصحى بدري ولا بسهر؟', 'إيه أكتر حاجة بتضحّكني؟', 'صيف ولا شتا: أنا بحب إيه؟'],
      },
    },
    en: {
      love: {
        greeting: 'My love,',
        asks: ['Will you still love me next year too?', 'Marry me?', 'Did you miss me?', 'Do I pick our next date?'],
        messages: ['You are the warm part of my days, even if the pyramids themselves freeze over.', 'If the whole world froze, your hand would be enough.', 'Every day with you beats the one before, and that is not just penguin talk.'],
        who: ['Which of us gets upset first?', 'Which of us makes up first?', 'Which of us said “I love you” first?', 'Which of us is more jealous?', 'Which of us falls asleep mid-call?', 'Which of us picks the restaurant and regrets it?'],
        questions: ['Where was our first date?', 'Which of us said “I love you” first?', 'What is my favourite food?', 'What did I notice about you first?', 'Which of us makes up first?', 'What is our song?'],
      },
      friends: {
        greeting: 'My friend,',
        asks: ['Will you still put up with me next year?', 'Is the next dinner on you?', 'Am I your best friend?', 'Do you admit I was right?'],
        messages: ['It is cold out, but you make it warmer. Do not get used to me saying that.', 'If the pyramids freeze and fall over, I will be next to you, filming and laughing.', 'Thank you for putting up with all this. There is no raise coming.'],
        who: ['Which of us says “on my way” from bed?', 'Which of us owes the other money?', 'Which of us replies two days later?', 'Which of us is lost without a map?', 'Which of us eats off the other’s plate?', 'Which of us gets caught first if we rob a bank?'],
        questions: ['Where did we meet?', 'Which of us is always late?', 'What annoys me the most?', 'Which of us owes the other money?', 'What do I always order?', 'Which of us replies two days later?'],
      },
      siblings: {
        greeting: 'Dear {brother|sister},',
        asks: ['Will you stop taking my things?', 'Do I get the remote today?', 'Am I mum’s favourite?', 'Will you make me tea?'],
        messages: ['We fight every day, but nobody else gets to upset you.', 'If the pyramids freeze, I am telling mum it was you.', 'Thank you for being here. Now give my charger back.'],
        who: ['Which of us broke it and said nothing?', 'Which of us steals the charger?', 'Which of us gets shouted at more?', 'Which of us sleeps until noon?', 'Which of us empties the fridge?', 'Which of us fakes sleep when there are errands?'],
        questions: ['Which of us broke it and said nothing?', 'Whose name does mum call first?', 'Where did I hide the sweets?', 'Which of us sleeps until noon?', 'What did we fight over as kids?', 'Which food do I run away from?'],
      },
      family: {
        greeting: 'My dear,',
        asks: ['Will you keep me in your prayers?', 'Are we eating together on Friday?', 'Did you miss me?', 'Am I your favourite?'],
        messages: ['Home is warm because you are in it, even if the pyramids freeze.', 'Thank you for every time you told me to dress warm.', 'However cold it gets, being together warms it up.'],
        who: ['Which of us says “dress warm” more?', 'Which of us falls asleep in front of the TV?', 'Which of us eats the last slice of cake?', 'Which of us looks for glasses they are wearing?', 'Which of us sends good-morning flowers?', 'Which of us is louder on the phone?'],
        questions: ['What is my favourite home-cooked meal?', 'What did I want to be when I was little?', 'Who at home always says “dress warm”?', 'Where was our first summer holiday?', 'What did I always cry about?', 'Who falls asleep in front of the TV?'],
      },
      any: {
        greeting: 'Dear',
        asks: ['Shall we meet soon?', 'Is the next coffee on you?', 'Did this make you smile?', 'Did the penguin do well?'],
        messages: ['It is cold out, so I sent a penguin to check on you.', 'A small word from behind the window: you matter.', 'Even if the pyramids freeze, I will still think of you.'],
        who: ['Which of us would freeze first in real snow?', 'Which of us is late more often?', 'Which of us laughs at the wrong time?', 'Which of us drinks more coffee?', 'Which of us would film the frozen pyramids first?', 'Which of us forgets more?'],
        questions: ['Where did we first meet?', 'Tea or coffee: which do I like?', 'What word do I say the most?', 'Early bird or night owl: which am I?', 'What makes me laugh the most?', 'Summer or winter: which do I like?'],
      },
    },
  };

  const words = (lang, relation) => ({ ...TEXT[lang], ...RELATION_TEXT[lang][relation] });

  // The gender form is chosen first, so braces typed by a person are never touched
  const fill = (text, gender, values = {}) => text
    .replace(/\{([^|{}]*)\|([^|{}]*)\}/g, (_, m, f) => gender === 'f' ? f : m)
    .replace(/%(\w+)/g, (_, key) => values[key] ?? '');

  /* =====================================================================
     The card travels inside the link, after the #, so it never reaches a server
     ===================================================================== */
  const LIMIT = { name: 20, question: 70, answer: 30, message: 200, ask: 80 };
  const MAX_QUESTIONS = 3;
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

  // A question with no answers is a "which of us" question: its answers are the two names
  const isWho = q => !q.right;

  function toHash(card) {
    const fields = [1, card.lang, card.relation, card.gender, card.from, card.to, card.message, card.ask,
      ...card.questions.flatMap(q => [q.question, q.right, q.wrong])];
    return PREFIX + pack(fields.join(SEPARATOR)) + END;
  }

  // Returns the card, or null when the link is missing, damaged or cut short
  function fromHash(hash) {
    if (!hash.startsWith(PREFIX) || !hash.endsWith(END)) return null;
    try {
      const [version, lang, relation, gender, from, to, message, ask, ...rest] = unpack(hash.slice(PREFIX.length, -END.length)).split(SEPARATOR);
      const count = rest.length / 3;
      if (version !== '1' || !TEXT[lang] || !RELATIONS.includes(relation) || !['m', 'f'].includes(gender)) return null;
      if (!Number.isInteger(count) || count < 1 || count > MAX_QUESTIONS) return null;
      const card = {
        lang, relation, gender,
        from: clean(from, LIMIT.name), to: clean(to, LIMIT.name),
        message: clean(message, LIMIT.message), ask: clean(ask, LIMIT.ask),
        questions: Array.from({ length: count }, (_, i) => ({
          question: clean(rest[i * 3], LIMIT.question), right: clean(rest[i * 3 + 1], LIMIT.answer), wrong: clean(rest[i * 3 + 2], LIMIT.answer),
        })),
      };
      const texts = [card.from, card.to, card.message, card.ask, ...card.questions.map(q => q.question)];
      return texts.every(Boolean) && card.questions.every(q => !q.right === !q.wrong) ? card : null;
    } catch { return null; }
  }

  // A quick-play challenge only carries the score to beat and the language
  const toChallenge = (score, lang) => `#c=${score}-${lang}`;
  function fromChallenge(hash) {
    const [, score, lang] = hash.match(/^#c=([1-9]\d{0,4})-(ar|en)$/) || [];
    return score ? { score: Number(score), lang } : null;
  }

  const whatsapp = text => `https://wa.me/?text=${encodeURIComponent(text)}`;

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { /* older browser or no permission */ }
    const box = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(box); box.select();
    const done = document.execCommand('copy');
    box.remove();
    return done;
  }

  return { SUPPORT, TEXT, RELATION_TEXT, RELATIONS, LIMIT, MAX_QUESTIONS, words, fill, clean, isWho, toHash, fromHash, toChallenge, fromChallenge, whatsapp, copy };
})();
