// 断天录 · 序章 + 第一章（M4）
// 开局（出身 + 问题池）由引擎处理

VAR huiyin = 3
VAR caiji = 1
VAR danqi = 4
VAR shigu = 2
VAR xin = 2
VAR yi = 2
VAR zhinan = 1

VAR hp = 42
VAR maxhp = 42
VAR qi = 6
VAR maxqi = 10
VAR st = 6
VAR maxst = 10

VAR delivered = false
VAR day = 0
VAR place = "怀朔"  // 舆图上的当前城池；册·舆图「前往」会改它
VAR route = ""
VAR yinji = ""
VAR echo_iron = false
VAR echo_old = false

VAR weapon = "dao"
VAR armor = "布衣"
VAR pin = 2

VAR combat_result = ""
VAR traded = false

VAR qian = 0
VAR has_food = 0
VAR has_fire = 0
VAR has_med = 0
VAR helped_ah = false
VAR robbed = false
VAR guard_result = ""

-> night

// ────────────────────────────── 序章
=== night ===
# scene:雪夜守夜
烽燧上只有四个人：你，阿六敦，队主斛律伏连，还有一个总在咳嗽的老卒。
火盆里的炭快没了。城下的风里，有声音。
* [侧耳听]
    ~ yi = yi + 1
    墙里有人数数。一、二、三……数到七，停了。过一会儿，又从头数。
    ~ echo_old = true
    -> knock
* [走到垛口往下看]
    ~ zhinan = zhinan + 1
    城下有一块雪不落，干干的，像那里有个屋顶。
    -> knock
* [问阿六敦]
    ~ huiyin = huiyin + 1
    "别听。听了就退不回去了。"阿六敦往火盆那边挪了挪。
    -> knock

=== knock ===
# scene:三声叩墙
三更。墙里传来三声，很轻，很稳。
* [回话]
    -> reply
* [叫醒阿六敦]
    ~ huiyin = huiyin + 1
    你摇醒他。他没有问为什么，只把刀放到手边。
    -> reply
* {danqi >= 4} [下城去看]
    -> wall
* [什么也不做，等天亮]
    -> dawn

=== reply ===
# scene:墙外的人
墙外传来人声，闷闷的："开开门……我们是邻烽的……沃野反了……"
# observe:alarm
队主一把按住号角。「沃野在咱们西头。那边要是断了粮道，下一个挨饿的就是怀朔。」
* [追问六镇如何相守]
    # learn:junhu
    # learn:bianmin
    # learn:taixuesheng
    「朝廷迁去洛阳，镇兵还得守在这里。军府发粮，各镇举火相救。你瞧，西边亮了几处？」
    -> dawn
* {danqi >= 4} [从城门缝里侧身出去]
    -> wall
* [回城，叫醒所有人 # act:wake]
    ~ st = st - 1
    号角响起来。这一夜，怀朔没有人再睡着。
    -> dawn
* [守在城头，等天亮]
    -> dawn

=== wall ===
# scene:墙根 · 铁柱
# observe:iron
雪没过脚踝。墙根外三丈，一块黑地，干干的。
地上有三根铁柱，半截埋着，露出的一截全是霜。
队主在城头喊："那字，能带出去吗？记不住就拓。拓下来的，比记在脑子里可靠。"
* [读石板上的字 # act:stone]
    ~ zhinan = zhinan + 1
    ~ echo_iron = true
    你蹲下。石板露出半个面，刻的是更老的隶书：北门第二柱。天地相绝，勿启。
    -> wolf
* [把字拓下来 # act:rub]
    ~ yi = yi + 1
    ~ echo_iron = true
    { yi >= 4:
        ~ yi = yi + 1
        你把纸按在石面上，用炭条一下一下地拓。字很深，拓出来是黑的。
        # item:rubbing,1
    - else:
        你只有半块炭。你照着描了一遍，墨迹糊了，但"北门第二柱"几个字还认得出。
        # item:rubbing,1
    }
    -> wolf
* {danqi >= 5} [伸手去摸铁柱 # act:touch]
    ~ danqi = danqi + 1
    铁柱冷得不像铁，像一块被冬天忘记的东西。你摸完，手指麻了很久。
    -> wolf
* [回城]
    -> dawn

=== wolf ===
# scene:狼
# combat:wolf
雪地里，一只饿狼拖着半只羊，从墙根绕过来。
# await_combat:wolf_after
-> wolf_after

=== wolf_after ===
{ combat_result == "win":
    狼倒在雪里，抽了两下，不动了。
- else:
    { combat_result == "escape":
        狼退进黑地里，回头看了你一眼。
        那一眼不像是怕你，像是记住了你。
    - else:
        狼松开你，退开两步。雪地上留下你爬过的痕迹。
        你活了下来，但这不算赢。
    }
}
# combat_end
-> dawn

=== dawn ===
# scene:天亮
天快亮时，雪小了。
城下那三个人还缩在墙根，冻得像两块石头。
队主站在垛口，说："我阿爷说，咱守的不是边。边是给朝廷看的。"
他停了停。
"咱守的是底下的梁。"
-> dawn_choices

=== dawn_choices ===
* {traded == false} [叫住路过的货郎]
    ~ traded = true
    -> trade
* [留下，守烽燧 # act:stay]
    ~ route = "守烽"
    -> ch1_intro
* [追那三个人，问沃野的情形 # act:chase]
    ~ route = "流民"
    -> ch1_intro
* [带阿六敦南下，去洛阳 # act:south]
    ~ route = "南下"
    -> ch1_intro

=== trade ===
# trade:huolang
# await_trade:dawn_choices
-> dawn_choices

// ────────────────────────────── 第一章
=== ch1_intro ===
# scene:第一章 · 怀朔将破
# checkpoint:第一章
# day:1
# observe:revolt
正光五年（524）春，怀朔。
雪化了，路还是泥的。沃野的火已经烧了半年，六镇都在等一个说法。
军府把城门关了一半：只许进，不许出。
# await_chapter_question:ch1-ch1_city
-> ch1_city

=== ch1_city ===
# scene:城门
你站在城门口。守门的兵认得你，也认得你身后没有靠山。
{echo_iron: 你想起墙根那三根铁柱。城门的样子，有点像。}
* [报上出身，求个差事 # act:city_report]
    ~ shigu = shigu + 1
    # day:1
    你进了城。有人给你记了个名字。
    -> ch1_grain
* [绕到城墙背面，找铁柱的入口 # require:yi>=6 # act:city_secret]
    ~ yi = yi + 1
    # day:1
    你绕到城墙背面。石缝里有个能过人的缺口，像是早年挖的。
    -> ch1_grain
* [翻墙进城 # act:city_climb]
    ~ danqi = danqi + 1
    # day:1
    你从一段塌了的墙翻进去。落地时崴了脚，但不严重。
    -> ch1_grain
* [塞钱给守门兵 # act:city_bribe]
    钱递过去，门开了一条缝。 # money:-10
    # day:1
    -> ch1_grain
* [在城外等到天黑 # act:city_wait]
    # day:3
    城门关了。你在墙根蹲了一夜，听见城里有哭声。
    -> ch1_grain

=== ch1_grain ===
# scene:军府点粮
军府门口排着队。军需官头也不抬："一人一斗，多的一粒没有。"
* {shigu >= 4} [讲价 # act:haggle]
    # day:1
    你把话说到他爱听的地方。他多给了半斗。
    # item:food,1
    -> ch1_break
* {danqi >= 5} [演武换粮 # act:drill]
    # day:1
    你在校场赢了两个兵。军需官看了看你，多给了两斗。
    # item:food,2
    -> ch1_break
* [花钱买 # act:buy_food]
    你数出二十个钱，换了一袋粮。
    # money:-20
    # item:food,3
    -> ch1_break
* [硬闯粮仓 # act:raid]
    ~ danqi = danqi + 1
    ~ caiji = caiji + 1
    你把排队的人推开，往里闯。
    -> ch1_guard
* [忍着，只领自己的]
    ~ shigu = shigu + 1
    你领了自己那一份，一句话没说。
    # item:food,1
    -> ch1_break

=== ch1_guard ===
# scene:粮仓门口
# combat:guard
一个亲兵横枪拦住你。他不想杀人，只想拦住你。
# await_combat:ch1_grain_win
-> ch1_grain_win

=== ch1_grain_win ===
~ guard_result = combat_result
{ combat_result == "win":
    亲兵倒下了。你抢了一袋粮，跑了。
    # item:food,2
- else:
    你没能闯进去。军需官冷冷看着你，什么也没说。
}
# combat_end
-> ch1_break

=== ch1_break ===
# scene:城破
# observe:fall
三更，城外响起号角。怀朔城破了。
火光从西边烧过来，街上的人像水一样往南流。
* {huiyin >= 4} [去救阿六敦一家 # act:rescue]
    ~ helped_ah = true
    ~ huiyin = huiyin + 1
    # day:1
    你把他们从塌了一半的屋子里拖出来。阿六敦没有说谢。
    -> ch1_cold
* [抢官仓]
    ~ robbed = true
    ~ caiji = caiji + 1
    你抢了半袋盐和两匹布，转身就走。
    # item:cloth,2
    -> ch1_cold
* [跟骑兵走]
    ~ shigu = shigu + 1
    你跟着一队骑兵出了西门。他们没有问你叫什么。
    -> ch1_cold
* [独自出城 # act:escape]
    # day:1
    你从城墙的缺口爬出去，没有回头。
    -> ch1_cold

=== ch1_cold ===
# scene:火与雪
# survival:cold_night
你在城外的破庙里歇脚。伤口冻得发木。
* {has_fire == 1} [用火折生火 # act:fire]
    火亮起来，伤口暖了一点。
    # item:fire,-1
    ~ hp = hp + 5
    -> ch1_ahliudun
* {has_food == 1} [吃一块干粮 # act:food]
    你啃了一块干粮，胃里好受了一些。
    # item:food,-1
    ~ st = st + 2
    -> ch1_ahliudun
* [硬撑 # act:endure]
    ~ hp = hp - 5
    你把头埋进衣领里，等天亮。
    -> ch1_ahliudun

=== ch1_ahliudun ===
# scene:阿六敦
阿六敦在破庙外等你。他说他要去找失散的家人。
{helped_ah: 他看了你一眼，说："昨天那事，我记着。"}
* [陪他去 # act:accompany]
    ~ huiyin = huiyin + 2
    # day:2
    你们走了两天，找到了他母亲的鞋，没找到人。
    -> ch1_road
* [劝他先走 # act:advise]
    ~ shigu = shigu + 1
    "先活下来，再找。"你没有看他的眼睛。
    -> ch1_road
* [不表态 # act:silent]
    你什么也没说。他站了一会儿，自己走了。
    -> ch1_road

=== ch1_road ===
# scene:南下
# day:3
# arrive:post
你沿着官道往南走。路上的流民越来越多，脸上的表情越来越像。
-> ch1_post

=== ch1_post ===
# scene:驿站
# observe:crowd
# observe:missing
# observe:arrived
# observe:request
脚夫说粮车在渡口丢了，车夫却说亲眼见它进仓。驿吏正求人查簿，第十日晨封存。
驿站里挤满了人。有人在哭，有人在算账，有人在说洛阳。
{robbed: 有个粮商盯了你很久，最后什么也没说。}
* [指认脚夫误传粮讯 # act:accuse]
    -> rebuttal
* [问粮价]
    一斗粟涨到了三十钱，还没人肯卖。
    -> ch1_choice
* [问兵事]
    "尔朱家的兵过了河。""谁说的？""谁都说。"
    -> ch1_choice
* [问路]
    往南三条路，一条近，一条有兵，一条没人走过。
    -> ch1_choice

* [向驿吏打听粮车]
    -> inquiry

=== inquiry ===
# observe:receipt
驿吏从袖里抽出一张回执。三车粟，昨日入仓。
* {day < 9} [答应查簿 # act:accept]
    # promise:request
    「第十日一早就封存。你得赶在那以前交给我。」
    -> investigate
* [指认脚夫误传粮讯 # require:knows_receipt # act:accuse]
    -> rebuttal
* [只看回执，告辞]
    -> ch1_choice

=== rebuttal ===
你把押印的日期指给脚夫看。他想了想，道：「那天雾大，我见车辙断在岸边，只当是翻下了河。」
-> ch1_choice

=== investigate ===
* [沿官道查三日 # act:fast]
    # day:3
    -> found
* [逐户访查四日 # act:slow]
    # day:4
    -> found
* [向驿吏辞去差事]
    # observe:release
    「也好，我另找人。」
    -> ch1_choice

=== found ===
# observe:book
# item:ledger,1
你在仓里找到原簿，三车都有押字。脚夫还在等消息。
* [挑选交给驿吏的材料]
    -> present
* [向脚夫复述账目 # act:tell]
    -> report
* [收好原簿，继续赶路]
    -> ch1_choice

=== present ===
* [交出账簿原件 # act:give]
    ~ delivered = true
    # observe:handed
    驿吏收下账簿，郑重落印。
    -> after_delivery
* [取消，收回原簿]
    -> after_delivery

=== after_delivery ===
* [向脚夫复述账目 # act:tell]
    -> report
* [继续赶路]
    -> ch1_choice

=== report ===
「三车，一车也没少。」脚夫低头掰着手指，又算了一遍。
* [等驿里回音]
    {day >= 9 && delivered == false:
        # observe:late
        驿里捎来封条：过期不收。
    - else:
        驿里没有新信。
    }
    -> ch1_choice
* [不等了]
    -> ch1_choice

=== ch1_choice ===
# scene:去向
* [去晋阳]
    ~ route = "晋阳"
    -> ch1_end
* [留在河北]
    ~ route = "河北"
    -> ch1_end
* [去洛阳]
    ~ route = "洛阳"
    -> ch1_end

=== ch1_end ===
# scene:第一章 · 完
# chapter_end
正光五年春，怀朔陷。
{helped_ah: 你带出了阿六敦一家。}
{robbed: 你也在乱里抢过官仓。}
{guard_result == "win": 你打翻过一个军府亲兵。}
你在路上走了 {day} 日，身上还剩 {qian} 钱。
往{route}去。
六镇的火，烧到了河北。你活下来了。这只是开始。
-> END
