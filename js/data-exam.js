/* 英検の出題形式に合わせた問題：会話応答／会話リスニング／文のリスニング／長文読解／英作文（3級） */
(function(){
const D=EK.D,L=s=>s.trim().split('\n').map(x=>x.trim().split('|'));
const C4=`How was your weekend?|It was great.|Yes, I do.|On Sunday.|週末はどうだった？—とてもよかったよ。
Whose pencil is this?|It's mine.|It's on the desk.|It's yellow.|これはだれのえん筆？—わたしのです。
Can I use your dictionary?|Sure. Here you are.|No, I'm not.|It's a good book.|辞書を使ってもいい？—いいよ。はい、どうぞ。
What time did you get up this morning?|At six thirty.|For two hours.|In my room.|今朝は何時に起きた？—6時半に。
How long does it take to the station?|About ten minutes.|By bus.|Two kilometers.|駅までどのくらいかかる？—10分くらい。
Would you like some more cake?|No, thank you. I'm full.|Yes, I am.|I made it.|ケーキをもう少しいかが？—いいえ、けっこうです。おなかいっぱい。
Why were you late for school?|Because I missed the bus.|At eight o'clock.|I go by bike.|なぜ学校におくれたの？—バスに乗りおくれたから。
Which do you want, tea or juice?|Juice, please.|Yes, I do.|It's delicious.|紅茶とジュース、どっちがいい？—ジュースをください。
Let's play tennis after school.|Sounds good.|I'm fine.|It's mine.|放課後テニスをしよう。—いいね。
How many students are there in your class?|There are thirty.|They are students.|It's big.|クラスに生徒は何人いる？—30人います。
What are you going to do tomorrow?|I'm going to visit my uncle.|I visited my uncle.|Yes, I am.|明日は何をするつもり？—おじをたずねるつもり。
May I help you?|Yes. I'm looking for a T-shirt.|You're welcome.|No, you can't.|いらっしゃいませ。—はい、Tシャツをさがしています。
Where did you buy that bag?|At the department store.|Last Saturday.|It was cheap.|そのかばん、どこで買ったの？—デパートで。
Thank you for your help.|You're welcome.|Yes, please.|Me, too.|手伝ってくれてありがとう。—どういたしまして。
How's the weather in Sendai?|It's snowing.|It's Monday.|It's far.|仙台の天気はどう？—雪がふっているよ。
Who is that man?|He's my teacher.|He's fine.|He's in the park.|あの男の人はだれ？—わたしの先生です。
Do you have any pets?|Yes, I have a dog.|Yes, I am.|No, it isn't.|ペットを飼ってる？—うん、犬を飼ってるよ。
What's wrong?|I have a headache.|I'm right.|It's wrong.|どうしたの？—頭がいたいんだ。
When is your birthday?|It's May fifth.|I'm twelve.|It's a present.|たんじょう日はいつ？—5月5日です。
Can you pass me the salt?|Here you are.|Yes, I do.|It's salty.|塩を取ってくれる？—はい、どうぞ。`;
const C3=`Have you finished your homework yet?|Not yet. I'll do it after dinner.|Yes, I do it every day.|It was very easy.|宿題はもう終わった？—まだ。夕食のあとでやるよ。
Shall I carry your bag?|Thank you. That's very kind of you.|Yes, I will.|No, I haven't.|かばんを持ちましょうか？—ありがとう。ご親切に。
How long have you lived in this town?|For about five years.|Since I was happy.|Five years ago.|この町にどのくらい住んでいるの？—5年くらい。
Could you tell me how to get to the museum?|Sure. Go straight and turn left.|It opens at nine.|I went there by bus.|博物館への行き方を教えてくれませんか？—まっすぐ行って左です。
Why don't we go to the movies this weekend?|That's a good idea.|Because I like movies.|I went there last week.|週末、映画に行かない？—いい考えだね。
Have you ever been to Hokkaido?|Yes, I've been there twice.|Yes, I go there now.|No, I didn't.|北海道に行ったことある？—うん、2回行ったことがあるよ。
I have a bad cold.|That's too bad. Take care.|That sounds fun.|You're welcome.|ひどいかぜをひいているんだ。—それはいけないね。お大事に。
May I speak to Ken, please?|Sorry, he's out now.|Yes, you are.|I'm Ken's friend.|ケンをお願いします。—ごめんなさい、今出かけています。
What do you think of this plan?|I think it's great.|I think so, too.|Yes, I do.|この計画をどう思う？—すばらしいと思うよ。
Do you know where the post office is?|It's next to the bank.|It's open now.|Yes, I sent a letter.|ゆうびん局がどこにあるか知ってる？—銀行のとなりだよ。
Would you like me to open the window?|Yes, please. It's hot in here.|No, I wouldn't like it.|I opened it.|まどを開けましょうか？—お願いします。ここは暑いです。
I won first prize in the speech contest.|Congratulations! You did it.|That's too bad.|I'm sorry to hear that.|スピーチコンテストで1位を取ったよ。—おめでとう！
How often do you practice the piano?|Three times a week.|For three years.|In the music room.|どのくらいピアノを練習するの？—週に3回。
What would you like to drink?|I'd like some orange juice.|I like to drink.|Yes, I would.|お飲みものは何になさいますか？—オレンジジュースをください。
Is it OK if I sit here?|Sure. Go ahead.|Yes, I am.|No, I don't sit.|ここにすわってもいい？—もちろん。どうぞ。
What's the matter? You look tired.|I couldn't sleep well last night.|I'm looking at you.|It doesn't matter.|どうしたの？つかれて見えるよ。—昨夜よくねむれなかったんだ。
Which bus should I take to go to the stadium?|Take the number five bus.|It takes twenty minutes.|I took it yesterday.|スタジアムへはどのバス？—5番のバスに乗って。
I'm sorry I'm late.|That's all right.|You're welcome.|Here you are.|おくれてごめんなさい。—だいじょうぶだよ。`;
const DI4=`Mom, where's my soccer ball?|It's under your bed, Ken.|Thanks. I'm going to the park.|Come home by five.|Where is Ken's ball?|Under his bed.|In the park.|At school.|ボールはベッドの下にある。
Did you watch the baseball game last night?|No, I had to study for a test.|That's too bad. It was exciting.|I'll watch the next one.|Why didn't the girl watch the game?|She had to study.|She was sick.|She doesn't like baseball.|テスト勉強をしなければならなかった。
Excuse me. How much is this cap?|It's twelve dollars.|And the blue one?|That's fifteen dollars.|How much is the blue cap?|Fifteen dollars.|Twelve dollars.|Fifty dollars.|青いぼうしは15ドル。
What do you want to be in the future, Emi?|I want to be a nurse like my mother.|That's nice. I want to be a chef.|You're good at cooking.|What does Emi want to be?|A nurse.|A chef.|A teacher.|エミは母のようなかんご師になりたい。
Let's meet at the station at ten.|Can we meet at ten thirty? I have a piano lesson.|OK. Ten thirty is fine.|Thanks. See you then.|What time will they meet?|At ten thirty.|At ten.|At eleven.|10時半に会うことになった。
How do you come to school, Mike?|I usually come by bike.|How about today? It's raining.|My father drove me.|How did Mike come to school today?|By car.|By bike.|By bus.|今日は父が車で送ってくれた。
I went to the zoo with my family yesterday.|Really? What did you see?|I saw pandas and lions. The pandas were cute.|I want to go, too.|Where did the boy go yesterday?|To the zoo.|To the park.|To the museum.|昨日は家族と動物園に行った。
Are you free this Saturday?|Sorry, I'm going to visit my grandmother.|How about Sunday?|Sunday is OK.|What will the girl do on Saturday?|Visit her grandmother.|Go shopping.|Play tennis.|土曜日は祖母をたずねる。
Dad, can I have some cookies?|You can have two. Dinner is ready soon.|What's for dinner?|Curry and rice.|How many cookies can the boy have?|Two.|Three.|Five.|クッキーは2まいまで。
Whose umbrella is this?|It's my sister's. She left it yesterday.|It's very pretty.|She got it for her birthday.|Whose umbrella is it?|The girl's sister's.|The girl's.|The boy's.|かさは女の子の姉（妹）のもの。`;
const DI3=`Hi, Lisa. You look happy.|I am. I passed the English test.|Great. Did you study a lot?|Yes. I studied for two hours every night.|Why is Lisa happy?|She passed a test.|She got a present.|She finished her homework.|英語のテストに合格したから。
Welcome to Green Restaurant. Are you ready to order?|Yes. I'd like the pasta. Does it come with a salad?|No, but you can add one for two dollars.|Then I'll have a salad, too.|What will the man have?|Pasta and a salad.|Only pasta.|Only a salad.|パスタにサラダを追加した。
Tom, have you cleaned your room yet?|Not yet, Mom. I'm doing my homework now.|Please do it before your grandparents come.|OK. I'll do it right after this.|What will Tom do after his homework?|Clean his room.|Visit his grandparents.|Cook dinner.|宿題のあとすぐ部屋をそうじする。
Excuse me. Does this train go to Ueno?|No. You should take the train on Track 3.|When does it leave?|In five minutes. You should hurry.|What should the woman do?|Take the train on Track 3.|Wait for an hour.|Take a bus.|3番線の電車に乗る。
I'm thinking of joining the tennis club.|Really? I thought you liked soccer.|I do, but I want to try something new.|That sounds good.|Why does the boy want to join the tennis club?|He wants to try something new.|He doesn't like soccer.|His friend is in the club.|新しいことをためしたいから。
Did you hear about the school festival?|Yes. It was moved to next Friday because of the typhoon.|Oh, I didn't know that.|Our class will sell cookies.|Why was the festival moved?|Because of a typhoon.|Because of a test.|Because of a holiday.|台風のため来週の金曜日になった。
How was your trip to Kyoto?|It was wonderful. I visited many temples.|Did you buy anything?|Yes. I bought some green tea for my family.|What did the girl buy?|Green tea.|A postcard.|Some sweets.|家族に緑茶を買った。
Can you help me with this box? It's too heavy.|Sure. Where should I put it?|On the table by the window, please.|No problem.|Where will the man put the box?|On the table by the window.|Under the desk.|In the kitchen.|まどのそばのテーブルの上に置く。
I left my wallet at home.|Don't worry. I'll pay for your lunch today.|Thank you. I'll pay you back tomorrow.|That's fine.|What is the boy's problem?|He doesn't have his wallet.|He is not hungry.|He lost his lunch.|さいふを家にわすれた。
Have you decided what to give Dad for his birthday?|I'm going to make a cake. How about you?|I'll buy him a book about fishing.|He'll love it.|What will the boy give his father?|A book.|A cake.|A fishing rod.|男の子はつりの本を買う。`;
const T4=`Yuki likes cooking. Every Sunday, she makes lunch for her family. Last Sunday, she made spaghetti. Her brother said it was delicious.|What did Yuki make last Sunday?|Spaghetti.|Curry.|Sandwiches.|この前の日曜日はスパゲッティを作った。
I have a dog. His name is Max. I walk him in the park every morning before school. He likes running with me.|When does the boy walk his dog?|Every morning.|Every evening.|On Sundays.|毎朝、学校の前に散歩する。
Attention, students. Tomorrow's sports day will start at nine. Please bring your lunch and a hat. Don't be late.|What time will sports day start?|At nine.|At eight.|At ten.|運動会は9時に始まる。
Ken went to his grandfather's house last summer. They went fishing in the river and caught five fish. Ken wants to go again.|How many fish did they catch?|Five.|Four.|Nine.|魚を5ひきつった。
Mary's favorite subject is science. She wants to be a doctor in the future. So she studies hard every day.|What is Mary's favorite subject?|Science.|Math.|English.|好きな教科は理科。
Thank you for shopping at Sunny Market. Today, apples are one dollar each. Oranges are two dollars a bag.|How much is one apple?|One dollar.|Two dollars.|Three dollars.|りんごは1こ1ドル。
Tom usually goes to school by bus. But this morning he got up late, so his mother took him by car.|How did Tom go to school this morning?|By car.|By bus.|By bike.|今朝はねぼうして母の車で行った。
My sister is in the brass band. She plays the trumpet. She will have a concert next Saturday. I will go with my parents.|What does the girl's sister play?|The trumpet.|The piano.|The guitar.|姉（妹）はトランペットをふく。`;
const T3=`Last week, Kenji's class visited a farm. They learned how to grow vegetables and picked some tomatoes. Kenji took them home and made a salad for his family.|What did Kenji do with the tomatoes?|He made a salad.|He sold them.|He gave them to his teacher.|トマトで家族にサラダを作った。
Welcome to City Library. The library is open from nine to six. You can borrow five books for two weeks. Please be quiet in the reading room.|How long can people borrow books?|For two weeks.|For five days.|For six weeks.|本は2週間借りられる。
Amy has been learning Japanese for three years. Next month, she will visit Japan for the first time. She is excited to speak Japanese with her host family.|Why is Amy excited?|She will speak Japanese in Japan.|She will meet her teacher.|She passed a test.|日本でホストファミリーと日本語を話せるから。
Jack wanted a new bike, but it was too expensive. So he worked at his uncle's shop during summer vacation. Finally, he bought the bike with his own money.|How did Jack get the bike?|He bought it with his own money.|His uncle gave it to him.|He won it.|自分でかせいだお金で買った。
Good morning, passengers. This train will arrive at Nikko ten minutes late because of the heavy snow. We are sorry for the trouble.|Why will the train be late?|Because of heavy snow.|Because of an accident.|Because of strong wind.|大雪のため10分おくれる。
My grandmother is seventy years old, but she is very active. She started learning to swim last year. Now she can swim faster than me.|What did the speaker's grandmother start last year?|Learning to swim.|Learning to cook.|Running.|去年、水泳を習い始めた。
Emma's school has a cooking contest every fall. This year, Emma made apple pie with apples from her garden. She won second prize.|What prize did Emma win?|Second prize.|First prize.|Third prize.|エマは2位になった。
Tomorrow, we will visit the science museum. The bus leaves at eight thirty, so please come to school by eight fifteen. Don't forget your lunch.|What time should students come to school?|By eight fifteen.|By eight thirty.|By nine.|8時15分までに学校に来る。`;
const R4=`Cooking Class for Kids¶Let's make pizza together!¶Date: Saturday, July 12¶Time: 10:00 a.m. - 12:00 p.m.¶Place: City Hall, Room 2¶Price: 500 yen¶Please bring an apron and a towel.|子ども料理教室のお知らせ。市役所2号室、500円、エプロンとタオルを持ってくる。|Where is the cooking class?|At City Hall.|At a school.|At a restaurant.|What do the kids need to bring?|An apron and a towel.|Pizza and juice.|A hat and a bag.
From: Lucy¶To: Mika¶Hi Mika,¶Thank you for the birthday card. I had a party at home last Sunday. My mother made a big chocolate cake. Can you come to my house next Saturday? Let's watch a movie.¶Lucy|ルーシーからのメール。この前の日曜日に家でパーティー。次の土曜日に映画を見ようとさそっている。|When was Lucy's party?|Last Sunday.|Next Saturday.|Yesterday.|What does Lucy want to do next Saturday?|Watch a movie.|Make a cake.|Go shopping.
Takuya likes soccer very much. He practices with his team after school on Tuesdays and Fridays. Last month, his team played in a big game. They did not win, but Takuya got one goal. He was very happy.|タクヤは火曜と金曜にサッカーを練習。大きな試合で勝てなかったが1点入れてうれしかった。|When does Takuya practice?|On Tuesdays and Fridays.|Every day.|On Sundays.|Why was Takuya happy?|He got a goal.|His team won.|He got new shoes.
School Library News¶New books will come on Monday, May 8.¶You can borrow three books for one week.¶The library is open from 8:30 to 4:30.¶It is closed on Wednesdays.|学校図書館のお知らせ。3さつを1週間借りられる。水曜日は休み。|How many books can students borrow?|Three.|One.|Eight.|When is the library closed?|On Wednesdays.|On Mondays.|On Fridays.
Anna lives in Canada. Last winter, she came to Japan to see her friend Yumi. They went skiing in Nagano and ate hot soba. Anna liked soba very much. She wants to learn how to make it.|アンナは友だちのユミに会いに日本へ来た。そばが気に入り、作り方を習いたい。|Why did Anna come to Japan?|To see her friend.|To study Japanese.|To work.|What does Anna want to learn?|How to make soba.|How to ski.|How to speak French.`;
const R3=`Volunteers Wanted!¶Green Park Clean-up Day¶We need people to pick up garbage and plant flowers.¶Date: Sunday, April 20 (9:00 - 11:00)¶Meet at the east gate. Gloves and bags will be given to everyone.¶If it rains, the event will be held on April 27.|公園そうじのボランティアぼ集。ごみ拾いと花植え。雨なら4月27日に行う。|What will volunteers do?|Pick up garbage and plant flowers.|Sell flowers at the gate.|Play sports in the park.|What will happen if it rains?|The event will be held a week later.|The event will be held in a gym.|The event will be canceled.
From: Daniel¶To: Kenta¶Hi Kenta,¶I've just arrived in Australia. My host family is very kind. Yesterday, they took me to the beach, and I tried surfing for the first time. It was difficult, but I enjoyed it. I'll send you some pictures soon. How is the basketball team doing?¶Daniel|ダニエルはオーストラリアに着いたところ。初めてサーフィンをした。もうすぐ写真を送る。|What did Daniel do for the first time?|He tried surfing.|He played basketball.|He took pictures.|What will Daniel do soon?|Send some pictures.|Come back to Japan.|Join a team.
Chocolate is loved all over the world. It is made from cacao beans, which grow in hot countries. Long ago, people drank chocolate, and it was not sweet. Later, people in Europe added sugar and milk to it. Today, we can enjoy many kinds of chocolate.|チョコレートはカカオ豆から作られる。昔は飲み物であまくなかった。ヨーロッパの人がさとうとミルクを加えた。|What is chocolate made from?|Cacao beans.|Sugar and milk.|Coffee beans.|What did people in Europe do?|They added sugar and milk.|They grew cacao in cold places.|They stopped eating chocolate.
From: Ms. Brown¶To: All students¶The English speech contest will be held on November 15 in the school gym. Students who want to join must tell me by October 31. Each speech should be about three minutes long. The winner will get a dictionary.|スピーチコンテストは11月15日。参加したい人は10月31日までに伝える。優勝者は辞書がもらえる。|By when must students tell Ms. Brown?|By October 31.|By November 15.|By next week.|What will the winner get?|A dictionary.|A trophy.|Three books.
Sota's town has a small bakery which has been open for fifty years. The bread is baked early every morning. Last year, the owner became sick, and the shop was closed. Many people in the town helped him, and the bakery opened again this spring. Sota is glad because he loves its melon bread.|50年続くパン屋。去年は店主が病気で閉まったが、町の人が助けて今年の春に再開した。|Why was the bakery closed last year?|The owner became sick.|The bread was not popular.|The shop was too old.|Why is Sota glad?|The bakery opened again.|He got a job there.|He learned to bake.`;
const WR=`What is your favorite season?|いちばん好きな季節は？|I like summer the best.|I am like summer best.|My favorite season likes summer.|I have two reasons.|I have two reason.|There is reasons two.|First, I can swim in the sea.|First, I can swimming in the sea.|First, because swim sea.|Second, I can eat ice cream.|Second, ice cream can eat me.|Second, I eating ice cream.
Which do you like better, cooking or eating at a restaurant?|料理するのとレストランで食べるの、どちらが好き？|I like cooking better.|I like better cooking than.|I am cooking better.|I have two reasons.|I have reasons two.|I am two reasons.|First, cooking is a lot of fun.|First, cooking are a lot of fun.|First, cook is fun many.|Second, I can make my favorite food.|Second, I can made my favorite food.|Second, my favorite food can make.
What do you want to do during winter vacation?|冬休みに何をしたい？|I want to go skiing with my family.|I want go to skiing with my family.|I want to going ski.|I have two reasons.|Reasons are have two.|I have two reason.|First, I like winter sports.|First, I likes winter sports.|First, winter sports like me.|Second, we can enjoy the snow together.|Second, we can enjoyed the snow together.|Second, we enjoy can snow.
Do you like studying English?|英語の勉強は好き？|Yes, I do.|Yes, I am.|Yes, I like.|I have two reasons.|I has two reasons.|Two reasons I have are.|First, I want to talk with people from other countries.|First, I want talking with people from other countries.|First, I want to talk people other countries.|Second, English songs are interesting.|Second, English songs is interesting.|Second, English songs are interested.
E-mail: I heard you went to a festival. How many people went with you? And what did you eat there?|メールの2つの質問（何人で行った？何を食べた？）に答えよう。|I went there with three friends.|I went there three friends.|I go there with three friends yesterday.|I ate takoyaki, and it was delicious.|I eat takoyaki, and it was delicious.|I ate takoyaki, and it delicious.
E-mail: You got a new pet! What kind of pet is it? And what is its name?|メールの2つの質問（どんなペット？名前は？）に答えよう。|It is a small brown dog.|It is a dog small brown.|It are a small brown dog.|Its name is Coco.|It's name are Coco.|Name is its Coco.`;
D.conv={4:L(C4).map(p=>({a:p[0],opts:[p[1],p[2],p[3]],ans:p[1],ja:p[4],en:'A: '+p[0]+' ／ B: '+p[1],key:'c:'+p[0]})),3:L(C3).map(p=>({a:p[0],opts:[p[1],p[2],p[3]],ans:p[1],ja:p[4],en:'A: '+p[0]+' ／ B: '+p[1],key:'c:'+p[0]}))};
const dia=s=>L(s).map(p=>({lines:p.slice(0,4),q:p[4],opts:[p[5],p[6],p[7]],ans:p[5],ja:p[8],en:p[4]+' — '+p[5],key:'d:'+p[0]}));D.dia={4:dia(DI4),3:dia(DI3)};
const talk=s=>L(s).map(p=>({text:p[0],q:p[1],opts:[p[2],p[3],p[4]],ans:p[2],ja:p[5],en:p[1]+' — '+p[2],key:'t:'+p[0].slice(0,24)}));D.talk={4:talk(T4),3:talk(T3)};
const read=s=>L(s).map(p=>({text:p[0].replace(/¶/g,'\n'),ja:p[1],qs:[[p[2],p[3],p[4],p[5]],[p[6],p[7],p[8],p[9]]].map(q=>({q:q[0],opts:q.slice(1),ans:q[1],en:q[0]+' — '+q[1],key:'r:'+q[0]}))}));D.read={4:read(R4),3:read(R3)};
D.write=L(WR).map(p=>{const st=[];for(let i=2;i<p.length;i+=3)st.push({opts:[p[i],p[i+1],p[i+2]],ans:p[i]});return{q:p[0],ja:p[1],steps:st}});
})();
