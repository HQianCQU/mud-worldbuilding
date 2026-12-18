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

VAR opening = ""
VAR road_open = false
VAR elected = true
VAR reserve = true
VAR allied = true
VAR displaced = true
VAR private_debt = false
VAR cause = ""
VAR commander = ""
VAR standard = ""
VAR voucher = false
VAR redeemed = false
VAR heirloom = false
VAR heard_wall = false
VAR post_due = 9
VAR office = 0
VAR nights = 0
VAR oral = false
VAR ring_used = false
VAR du_dead = false
VAR deputy_dead = false
VAR leader = ""
VAR banner = ""
VAR cargo = "未发"
VAR eta = 0
VAR escorted = false
VAR receipt_read = false
VAR witnessed = false
VAR assisted = false
VAR response = ""
VAR destination = ""
VAR delivered = false
VAR day = 0
VAR era = "523 · 正光四年 · 冬"
VAR ch2_title_shown = false
VAR ch3_title_shown = false
VAR town_wall = false
VAR town_rumor = false
VAR town_ah = false
VAR town_junfu = false
VAR seen_notice = false
VAR camp_seen = false
VAR grain_done = false
VAR entry = ""
VAR town_visited = false
VAR city_seen = false
VAR heard_yin = false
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
正光四年（523）冬，怀朔。
夜从阴山那边压下来，风裹着雪粒打在垛口的砖上，像一层细沙。
烽燧上只剩你们四个：你，阿六敦，队主斛律伏连，还有一个总在咳嗽的老卒。
火盆里的炭烧到发白，谁也没有开口。城下的雪十分厚重，厚得听不见脚步声。
只有风穿过箭孔，发出低低的哨音。
* 侧耳听 # echo:你没有立刻出声，把呼吸放轻，等墙里的声音再说一遍。
    ~ yi = yi + 1
    墙里有人数数。一、二、三……数到七，便停止了。过了一会儿，又从头数起。
    你倾听了许久，直到更鼓敲过三更。
    ~ heard_wall = true
    -> knock
* [陪老卒坐一会儿，问他数到了几]
    ~ echo_old = true
    「往年数到七就停下。今年没有停下。」他把耳朵从砖上挪开，鬓边一片白霜。
    老卒咳了两声，没再说话。火盆里的炭又暗下去一分。
    -> knock
* 走到垛口往下看 # echo:那块不落雪的干地，像一根刺留在脑子里。
    ~ zhinan = zhinan + 1
    城下有一块雪始终没有融化，十分干燥，像那里有个屋顶。
    你回到火盆边，心里还记着那块干地。
    -> knock
* 问阿六敦 # echo:你问出口时，声音比自己想的轻。
    ~ huiyin = huiyin + 1
    "别听。听了就退不回去了。"阿六敦往火盆那边挪了挪。
    他把脸转向火盆，不再看你。
    -> knock

=== knock ===
# scene:三声叩墙
三更。墙里传来三声，十分轻微，十分平稳。
* [回话]
    -> reply
* 叫醒阿六敦 # echo:你先想到的是他，不是刀。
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
    「朝廷迁去洛阳，镇兵还得守在这里。军府发粮，各镇举火相救。你瞧，西边亮起了几处火光？」
    -> dawn
* {danqi >= 4} [从城门缝里侧身出去]
    -> wall
* 回城，叫醒所有人 # act:wake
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
队主在城头喊道："那字，能带出去吗？记不住就拓。拓下来的，比记在脑子里可靠。"
* 读石板上的字 # act:stone # echo:那几个字像钉进眼里，拔不出来。
    ~ zhinan = zhinan + 1
    ~ echo_iron = true
    你蹲下。石板露出半个面，刻的是更老的隶书：北门第二柱。天地相绝，勿启。
    你正要起身，雪地里有了动静。
    -> wolf
* 把字拓下来 # act:rub # echo:你怕自己记错，所以非要留一份在纸上。
    ~ yi = yi + 1
    ~ echo_iron = true
    { yi >= 4:
        ~ yi = yi + 1
        你把纸按在石面上，用炭条一下一下地拓。字迹十分深重，拓出来一片墨黑。
        # item:rubbing,1
    - else:
        你只有半块炭。你照着描了一遍，墨迹糊了，但"北门第二柱"几个字还认得出。
        # item:rubbing,1
    }
    你把纸收进怀里。雪地里有了动静。
    -> wolf
* {danqi >= 5} 伸手去摸铁柱 # act:touch # echo:手麻了，你却没缩回来。
    ~ danqi = danqi + 1
    铁柱冰冷得不像铁，像一块被冬天忘记的东西。你摸完，手指麻木了许久。
    你回头看时，雪地里已经有了动静。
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
        狼退进黑暗里，回头打量了你一眼。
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
队主站立在垛口，说道："我阿爷说过，咱守的不是边。边是给朝廷看的。"
他停顿了一下。
"咱守的是底下的梁。"
坡下有个货郎推着独轮车往南去，车铃响了一路。
-> dawn_choices

=== dawn_choices ===
{traded:
    你回到垛口。货郎的车铃在风里远了。
}
* {traded == false} [叫住路过的货郎]
    ~ traded = true
    -> trade
* 留下，守烽燧 # act:stay
    ~ opening = "守烽"
    -> prologue_end
* 追那三个人，问沃野的情形 # act:chase
    ~ opening = "流民"
    -> prologue_end
* 约阿六敦来日南下 # act:south
    ~ opening = "南下"
    -> prologue_end

=== prologue_end ===
# scene:序章 · 完
{opening == "守烽":
    你留下了。队主打量了你一眼，没有开口，只把号角挂回墙上。
    他说道：「守烽的人，得先学会等候。」
- else:
    {opening == "流民":
        你追出城门。雪地上三个人的脚印往南，步伐十分匆忙。
        你回头打量了烽燧一眼，火光还未熄灭。
    - else:
        阿六敦点头：「等候积雪融化就动身。我娘还在城里。」
        他把刀往腰后一别，像是已经动身了。
    }
}
天光已经放亮。怀朔的城门还开着，军府的粮车会从这条路上来。
往后的日子不会只在这一座烽燧上。你要进城了。
* 进怀朔 # chapter:开始第一章
    -> ch1_intro

=== trade ===
# trade:huolang
# await_trade:dawn_choices
-> dawn_choices

// ────────────────────────────── 第一章
=== ch1_intro ===
# scene:第一章 · 怀朔将破
# checkpoint:第一章
~ era = "524 · 正光五年 · 春"
# until:spring
# observe:revolt
正光五年（524）春，怀朔。
积雪融化，道路仍然泥泞。三月里，沃野举了兵，六镇都在等一个说法。
城门口的雪被踩成黑色泥浆。军府方向升起一缕炊烟，十分淡薄，像随时可能断绝。
军府把城门关了一半：只许进，不许出。
# await_chapter_question:ch1-ch1_city
-> ch1_city

=== ch1_city ===
# scene:城门
# room:gate
{city_seen:
    你又回到城门口。守门的兵打量了你一眼，没有再阻拦，也没有再追问。
- else:
    ~ city_seen = true
    你站在城门口。守门的兵认得你，也认得你身后没有靠山。
    {echo_iron: 你想起墙根那三根铁柱。城门的样子，有点像。}
}
* 报上出身，求个差事 # act:city_report # echo:你把话说得像求人，又像给对方一个台阶。
    ~ shigu = shigu + 1
    ~ entry = "report"
    # day:1
    你进了城。有人给你记了个名字。
    -> ch1_town
* 绕到城墙背面，找缺口进城 # require:yi>=6 # act:city_secret # echo:你没走正门，先想看看墙后头有什么。
    ~ yi = yi + 1
    ~ entry = "secret"
    # day:1
    你绕到城墙背面。石缝里有个能过人的缺口，像是早年挖的。
    -> ch1_town
* 翻墙进城 # act:city_climb # echo:落地那一下十分疼痛，你没有出声。
    ~ danqi = danqi + 1
    ~ entry = "climb"
    # day:1
    你从一段塌了的墙翻进去。落地时崴了脚，但不严重。
    -> ch1_town
* 塞钱给守门兵 # act:city_bribe
    ~ entry = "bribe"
    钱递过去，门开了一条缝。 # money:-10
    # day:1
    -> ch1_town
* 在城外等到天黑 # act:city_wait
    ~ entry = "wait"
    # day:3
    城门关了。你在墙根蹲了一夜，听见城里有哭声。
    -> ch1_town

=== ch1_town ===
# scene:怀朔城内
# room:street
# hub
{entry == "report":
    守门的兵放你进来，朝街里抬了抬下巴，算是认了你的名字。
- else:
    {entry == "secret":
        你从城墙背面的缺口钻进来，拍掉身上的土，混进街上的人流。
    - else:
        {entry == "climb":
            你从塌墙落地，崴了的脚还疼。街上没人多看你一眼。
        - else:
            {entry == "bribe":
                门缝只开了一下。你侧身挤进去，守门兵已经在看下一个人。
            - else:
                你在城外蹲到半夜，趁守门兵换班才摸进城。
            }
        }
    }
}
{town_visited:
    长街还是那条长街。雪水照旧从屋檐往下滴，告示又烂了一角。
- else:
    ~ town_visited = true
    进城门是一条长街。雪水从屋檐往下滴，落在青石上，砸出一个个小坑。
    街口的告示被雨雪泡烂了，只剩「迁」「粮」两个字还认得出。
    往西，军府的方向有炊烟，隐隐有排队的人声。往北，城墙根下堆着拆下来的门板。
    南边街角有个茶棚，几张破桌，围坐着几个等候消息的人。
}
附近能去：军府（西）、北门墙根（北）、茶棚（南）。
+ 去军府排队领粮 # been:grain_done
    -> ch1_grain_intro
+ 往北门墙根走 # been:town_wall
    -> ch1_wall
+ 去茶棚坐坐 # been:town_rumor
    -> ch1_tea
+ 找阿六敦 # been:town_ah
    -> ch1_ah_town
+ {grain_done} 回住处，收拾准备南迁 # exit
    -> departure

=== ch1_wall ===
# scene:北门墙根
# room:wall
{town_wall:
    墙根还是那三根铁柱。你没有再蹲下身去查看。
- else:
    ~ town_wall = true
    墙根背阴，雪化得慢。三根铁柱半埋在泥雪里，露出的一截发黑。
    更远处的墙缝里塞着几片破布，像是有人在这儿躲过夜。
    {echo_iron:
        石板上你能认出那行字：「北门第二柱。天地相绝，勿启。」
    - else:
        ~ echo_iron = true
        你蹲下，抹开泥。石板上刻着更老的隶书：「北门第二柱。天地相绝，勿启。」
        字迹十分深重，像是刻字的人怕后人看不见。
    }
}
+ [回长街]
    -> ch1_town

=== ch1_tea ===
# scene:街角茶棚
# room:tea
{town_rumor:
    茶棚里的人少了，还是那几句。水还是半开不开。
- else:
    ~ town_rumor = true
    茶棚四面漏风，炉子上的水半开不开。
    卖炭的说道，军府的粮只够半个月；挑担的说道，南边的驿站已经挤满了人，
    再晚去，连车都雇不上。
    有个从北边回来的行商压低声音：「第三烽下有一道门，只在大雪后开。
    想进山，得先让北门守军认你。」
    ~ heard_yin = true
    # observe:yin
}
{ch1_grain:
    有人认出你：「你不是在军府排过队么？」
}
+ [回长街]
    -> ch1_town

=== ch1_ah_town ===
# scene:阿六敦的墙根
# room:wall
{town_ah:
    阿六敦还在磨刀，没抬头。
- else:
    ~ town_ah = true
    阿六敦蹲在墙根磨刀。刀身十分陈旧，磨石也缺损了一角。
    他抬头看你一眼，又低下头：「军府点粮那天，别走正门。」
    你问他为什么，他没答，只把刀翻了个面。
}
+ [回长街]
    -> ch1_town

=== ch1_grain_intro ===
# scene:军府院前
# room:junfu
{town_junfu:
    军府院前还排着队，和上次一样。
- else:
    ~ town_junfu = true
    军府院墙十分高大，墙头插着几面褪色的旗。队伍从仓门一直排到街上。
    院门旁贴着一张新告示，墨还没干：即日起，迁户凭牌领粮，一人一斗。
}
附近能去：仓门（排队）、长街（回城）。
{not grain_done:
    * [排队领粮]
        -> ch1_grain
- else:
    排队的人认出你，说你已经领过了。军需官不会给第二份。
}
+ 看看院门旁的告示 # been:seen_notice
    {seen_notice:
        你又查看了一遍告示，还是那几行小字。
    - else:
        ~ seen_notice = true
        告示底下还有一行小字：南迁者另发三日口粮，须在出发前领。
    }
    -> ch1_grain_intro
+ [先不排，回长街]
    -> ch1_town

=== ch1_grain ===
# scene:军府点粮
# room:junfu
军府门口排着队。军需官头也不抬："一人一斗，多的一粒没有。"
* 替军需官核对重名的粮簿 # cost:1 # echo:你把两个同名的领粮人对上，没让人看出你在看什么。
    # day:1
    ~ office = 40
    # item:junfu_pass,1
    同名的两个人，一个左手按印，一个缺了左手。军需官添了一行，把腰牌借给了你。
    ~ grain_done = true
    -> ch1_grain_after
* {shigu >= 4} 讲价 # act:haggle # echo:你把话递到他爱听的地方，自己都觉得顺。
    # day:1
    你把话说到他爱听的地方。他多给了半斗。
    # item:food,1
    ~ grain_done = true
    -> ch1_grain_after
* {danqi >= 5} 演武换粮 # act:drill # echo:你赢了两场，手还在抖，脸上没带出来。
    # day:1
    你在校场赢了两个兵。军需官打量了你一番，多给了两斗。
    # item:food,2
    ~ grain_done = true
    -> ch1_grain_after
* 花钱买 # act:buy_food
    你数出二十个钱，换了一袋粮。
    # money:-20
    # item:food,3
    ~ grain_done = true
    -> ch1_grain_after
* 硬闯粮仓 # act:raid # echo:你推开人时，已经想好打起来先打谁。
    ~ danqi = danqi + 1
    ~ caiji = caiji + 1
    你把排队的人推开，往里闯。
    -> ch1_guard
* 忍着，只领自己的 # echo:你把话咽下去，像把刀收回鞘里。
    ~ shigu = shigu + 1
    你领了自己那一份，始终没有开口。
    # item:food,1
    ~ grain_done = true
    -> ch1_grain_after

=== ch1_grain_after ===
# scene:军府院外
# room:street
粮袋压在肩上，比看上去沉。队伍还在往前挪，有人为半斗粮吵起来。
附近能去：长街（再逛逛）、住处（准备南迁）。
+ [再在城里转转]
    -> ch1_town
* [回住处，收拾准备南迁]
    -> departure

=== ch1_guard ===
# scene:粮仓门口
# combat:guard
一个亲兵横枪拦住你。他不想杀人，只想拦住你。
# await_combat:ch1_grain_win
-> ch1_grain_win

=== ch1_grain_win ===
~ guard_result = combat_result
{ combat_result == "win":
    亲兵倒了下去。你抢了一袋粮，转身跑开。
    # item:food,2
- else:
    你没能闯进去。军需官面色冷淡地注视着你，什么也没有开口。
}
# combat_end
-> departure

=== departure ===
{heirloom:
    斛律金认出了你带来的《敕勒歌》。老卒们跟着唱起来，城头总算稳住了。
    ~ danqi = danqi + 1
    ~ heirloom = false
}
# scene:第一章 · 南迁前夜
{heard_yin && (echo_iron == false || danqi < 5 || office < 40):
    {echo_iron == false:
        北边第三烽的事，你还没见过那道门。
    - else:
        {danqi < 5:
            你还差些胆气，不敢一个人往北去。
        - else:
            军府没把腰牌给你，北门守军不会放行。
        }
    }
}
{guard_result == "win":
    你闯粮仓的事传开了。军府门口有人指你，也有人悄悄问你那袋粮从哪儿来。
}
{guard_result != "" && guard_result != "win":
    你被亲兵赶出来，粮没抢到，还在门口挨了两下。军需官记住了你的脸。
}
# chapter_end
你回到住处。门板上已经贴了迁户告示，隔壁的人正在拆门板，预备做车。
{echo_iron:你循着北门第二柱的旧字，在背面摸出一条通往第三烽的道。}
* {echo_iron && danqi >= 5 && office >= 40} 持军府腰牌北行，访第三烽 # cost:2
    # day:2
    # arrive:第三烽外
    -> north
* [留下备车，等到来春]
    -> ch2_gate

=== ch2_gate ===
# await_chapter_question:ch2-ch1_break
-> ch1_break

=== ch1_break ===
# until:fall
{ch2_title_shown == false:
    ~ ch2_title_shown = true
    第二章 · 降户　孝昌元年（525）春。
}
# scene:城破
# observe:fall
三更，号角声从城外传来。怀朔城池陷落。
火光从西边烧过来，把半边天照成暗红。雪水混着灰，顺着街往下流。
有人拖着门板，有人抱着孩子，谁也不看谁。
* {huiyin >= 4} 去救阿六敦一家 # act:rescue # echo:你冲进去的时候，没算值不值。
    ~ helped_ah = true
    ~ huiyin = huiyin + 1
    # day:1
    你把他们从塌了一半的屋子里拖出来。阿六敦没有说谢。
    你们跟着人流往西门挤，天亮前躲进城外一座破庙。
    -> ch1_cold
* 抢官仓 # echo:你先想的是，别人会不会也来抢。
    ~ robbed = true
    ~ caiji = caiji + 1
    你抢了半袋盐和两匹布，转身离开。
    城门已经烧起来了。你贴着墙根绕出去，在城外的破庙里喘了口气。
    # item:cloth,2
    -> ch1_cold
* 跟骑兵走 # echo:你没有询问他们去哪。一旦询问，就未必跟得上。
    ~ shigu = shigu + 1
    你跟着一队骑兵出了西门。他们没有问你叫什么。
    出城后队伍就散了。你落单在道边，摸进一座破庙避风。
    -> ch1_cold
* 独自出城 # act:escape
    # day:1
    你从城墙的缺口爬出去，没有回头。
    走到天亮，你在城外一座破庙里停下。
    -> ch1_cold

=== ch1_cold ===
# scene:火与雪
# survival:cold_night
你在城外的破庙里歇脚。伤口冻得发木。
* {has_fire == 1} 用火折生火 # act:fire
    火亮起来，伤口暖了一点。
    # item:fire,-1
    ~ hp = MIN(maxhp,hp + 5)
    -> ch1_ahliudun
* {has_food == 1} 吃一块干粮 # act:food
    你啃了一块干粮，胃里好受了一些。
    # item:food,-1
    ~ st = MIN(maxst,st + 2)
    -> ch1_ahliudun
* 硬撑 # act:endure
    ~ hp = MAX(1,hp - 5)
    你把头埋进衣领里，等候天亮。
    -> ch1_ahliudun

=== ch1_ahliudun ===
# scene:阿六敦
{helped_ah:
    阿六敦的母亲挨着火坐。她把两只湿鞋摆好，给你腾了个位置。
    -> settled
}
阿六敦不知从哪儿找来了。他在破庙外等你，说他要去找失散的家人。
{helped_ah: 他打量了你一眼，说道："昨天那事，我记着。"}
* 陪他去 # act:accompany # echo:你陪他赶了两天路，没有问值不值。
    ~ huiyin = huiyin + 2
    # day:2
    你们赶了两天路，找到了他母亲的鞋，没有找到人。
    -> ch1_road
* 劝他先行 # act:advise # echo:你的语气十分轻微，像替他做了决定。
    ~ shigu = shigu + 1
    "先活下来，再找。"你没有看他的眼睛。
    -> ch1_road
* 不表态 # act:silent
    你什么也没有开口。他站立了一会儿，独自离去。
    -> ch1_road

=== settled ===
# scene:破庙
庙里还躺着两个走不动的老人。阿六敦把包袱甩到肩上，向你问道：「一道同行，还是分开？」
* [替他们在庙里铺好草席，独自走]
    你把草席铺平，把火压小，天亮前一个人上了官道。
    -> ch1_road
* [扶老人上车，一道去驿站]
    ~ oral = true
    你把老人扶上车，阿六敦在旁边跟着。他说起祖父在第三烽见过的三道刻痕。
    太阳出来时，你们一起上了官道。
    -> ch1_road

=== ch1_road ===
# scene:南下
# day:3
# arrive:post
你沿着官道往南走。路上的流民越来越多，脸上的表情越来越像。
-> ch1_post

=== ch1_post ===
{post_due == 9:
    ~ post_due = day + 9
}
# scene:驿站
# observe:crowd
# observe:missing
# observe:arrived
# observe:request
脚夫说粮车在渡口丢了，车夫却说亲眼见它进仓。驿吏正求人查簿，第十日晨封存。
驿站里挤满了人。有人在哭泣，有人在算账，有人在谈论洛阳。
{robbed: 有个粮商盯了你许久，最后什么也没有开口。}
* 指认脚夫误传粮讯 # act:accuse
    -> rebuttal
* [问粮价]
    一斗粟涨到了三十钱，还没人肯卖。
    -> ch1_post
* [问兵事]
    "尔朱家的兵过了河。""从哪里听来的？""到处都有这个说法。"
    -> ch1_post
* [问路]
    往南三条路，一条近，一条有兵，一条无人经过。
    -> ch1_post

* [向驿吏打听粮车]
    -> inquiry
+ 往柳树底下的岔路口
    -> ch1_choice

=== inquiry ===
# observe:receipt
驿吏从袖里抽出一张回执。三车粟，昨日入仓。
* {day < post_due} 答应查簿 # act:accept
    # promise:request
    「第十日一早就封存。你得赶在那以前交给我。」
    -> investigate
* 指认脚夫误传粮讯 # require:knows_receipt # act:accuse
    -> rebuttal
* [只看回执，告辞]
    -> ch1_choice

=== rebuttal ===
你把押印的日期指给脚夫查看。他思索了片刻，说道：「那天雾大，我看见车辙在岸边消失，只当是翻下了河。」
-> ch1_choice

=== investigate ===
* 沿官道查三日 # act:fast
    # day:3
    -> found
* 逐户访查四日 # act:slow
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
* 向脚夫复述账目 # act:tell
    -> report
* [收好原簿，继续赶路]
    -> ch1_choice

=== present ===
* 交出账簿原件 # act:give
    ~ delivered = true
    # observe:handed
    驿吏收下账簿，郑重落印。
    -> after_delivery
* [取消，收回原簿]
    -> after_delivery

=== after_delivery ===
* 向脚夫复述账目 # act:tell
    -> report
* [继续赶路]
    -> ch1_choice

=== report ===
「三车，一车也没少。」脚夫低头掰着手指，又算了一遍。
* [等驿里回音]
    {day >= post_due && delivered == false:
        # observe:late
        驿里捎来封条：过期不收。
    - else:
        驿里没有新信。
    }
    -> ch1_choice
* [不再等候]
    -> ch1_choice

=== ch1_choice ===
~ road_open = true
# scene:驿外岔路
官道在柳树底下分岔。到晋阳三日，河北安置点四日，洛阳九日。
* 去晋阳 # act:road_jinyang
    ~ destination = "jinyang"
    -> road
* 去河北安置点 # act:road_camp
    ~ destination = "camp"
    -> road
* 去洛阳 # act:road_luoyang
    ~ destination = "luoyang"
    -> road
* [留在驿站替人写家书]
    你在驿站替人写家书。信里多是「安好」，没人写真话。
    暑气退时，南边的消息多了起来。
    -> autumn

=== road ===
~ road_open = false
{destination == "jinyang":
    往西的路沿着汾水延伸。同行的人说道，晋阳的城门在入夜前关闭。
- else:
    {destination == "camp":
        往河北要先过浮桥。挑担的人说道，桥上盘查得紧，粮车不好过。
    - else:
        往南是洛阳。官道上流民最多，脚步太快容易冲散，脚步太慢容易掉队。
    }
}
* [趁渡口尚通，直接上路]
    -> onward
* [随慢车走，途中可能封路]
    -> crossing

=== crossing ===
# travel:block
# scene:渡口封路
渡口浮桥坍塌。桥那头的车马，一字排开，看不见尽头。
* 沿原路续程 # cost:2
    # day:2
    你们绕到上游一处浅滩，涉水过去。车轴上缠了草绳，走得比原路慢。
    -> onward
* 折回驿站 # cost:2
    # day:2
    # arrive:post
    你沿原路回驿站。桥梁一直没有修复，你在驿站等候了整个夏天。
    -> autumn

=== onward ===
# travel:finish
风把官道上的尘土刮进眼里。
-> autumn

=== autumn ===
~ road_open = false
# until:relief
# scene:降户 · 秋赈
秋来，二十余万降户分徙冀、定、瀛三州。你在{place}。今日开簿，第十日晨封账。
{place == "晋阳": -> office_grain}
{place == "洛阳": -> audit}
{place == "降户营": -> convoy}
-> absent

=== convoy ===
# ship:1
# scene:河北 · 最后一里
一辆粮车陷在泥里。车夫把肩膀顶在车轴下，半天没动。
* 护送粮车进营 # cost:1
    ~ escorted = true
    ~ voucher = true
    # day:1
    车夫把缰绳递给你。两人满身泥，车轮总算转了。
    到营时，仓吏在你手背上盖了一道营印：「凭这个，走前能兑一份粮。」
    -> distribution
* [截粮，把车赶往别处]
    ~ cargo = "截走"
    # item:food,2
    你拆了封口。袋上那道红印，半夜还沾在你手上。
    -> distribution
* [让路，等分粮]
    -> distribution

=== distribution ===
# until:seal
封账的梆子声传来。
~ witnessed = true
刘婆用木牌刮平斗口。{cargo == "到营":香会的粥里，今日看得到米。|赈粮没到，香会只剩一把糠。}
{escorted:
    她认得车上的泥印，塞给你半块布施木牌。
    # item:liupo_token,1
}
* {yi >= 5 || huiyin >= 5} [替刘婆记名]
    ~ assisted = true
    {yi >= 5:
        粮袋下还藏着一本。她准你誊了一份。
        # item:xiang_roster,1
    }
    你在名册末尾添上自己的名字。刘婆打量了一眼，没有开口。
    -> uprising
* [替香会送粥]
    ~ assisted = true
    {not escorted:
        # item:liupo_token,1
    }
    粥分完了，锅底刮得见铁。你把碗放回车上。
    -> uprising
* [放下碗离开]
    你没有接那碗粥，转身走进营与营之间的空地。
    -> uprising

=== office_grain ===
~ road_open = true
晋阳仓门上了两道锁。军府肯出粮，还差个肯押字的人。签发一日，路上四日。
* 沿旧道去邺（四日） # act:road_ye
    ~ road_open = false
    ~ destination = "ye"
    # travel:finish
    邺城门外，向导在等人。营地还在一日路外。
    -> ye_gate

* [第四日办理调粮]
    # day:3
    -> dispatch
* [第五日办理调粮]
    # day:4
    -> dispatch
* [不押字]
    -> absent

=== ye_gate ===
~ road_open = true
* 随向导赴降户营 # cost:1 # act:road_camp
    ~ road_open = false
    ~ destination = "camp"
    # travel:finish
    向导带你沿河走。路被车辙和泥水切成一条一条，走到日暮，才看见营火。
    -> convoy
* [留在邺城]
    -> absent

=== dispatch ===
~ road_open = false
# day:1
# ship:4
车出了城。你手里只有一道发车的凭据。
* [留在军府等消息]
    -> rumor
* [离城回驿站（三日），让车队自行赶路]
    # day:3
    # arrive:post
    -> absent

=== audit ===
~ cargo = "扣押"
洛阳。商旅在茶棚里说道，河北那车粮，连车带人都没了。
# observe:lost_cart
* 查赈簿，递更正文书 # cost:4
    # day:2
    扣粮的朱笔压在旧印上。你抄下两处日期，封好递出去。
    # day:2
    # ship:4
    渡口放行了车辆，离营还要四日。
    -> rumor
* [合上簿子，离开茶棚]
    -> absent

=== rumor ===
# until:rumor
{place == "晋阳":
    商旅说车丢了，军府还没收到回信。
    # observe:lost_cart
}
* [等到第十三日，查阅回执]
    # day:2
    ~ receipt_read = true
    {cargo == "到营":
        回执上写着，第{eta - 599}日入仓，封账前已分粮。
        # observe:timely
    - else:
        第{eta - 599}日才入仓。封账已毕，只够救济留在营中的人。
        # observe:belated
    }
    -> uprising
* [不等回音]
    -> absent

=== absent ===
~ road_open = false
你只记下眼前人的名字。远处的事，还没人来讲。
-> uprising

=== uprising ===
# until:revolt
# scene:上谷来信
驿骑到了。马鞍下压着一封沾了汗的信。
{leader == "":
    诸营尚未议定首领。驿骑先行离开，约明日再报。
    -> postponed
}
驿骑带来一幅旗样。上谷举兵，发令人是{leader}，旗上写着「{banner}」。
* [收好旗样，等开春]
    -> ch3_gate

=== postponed ===
* 等各营再议 # cost:1
    # day:1
    一日过去，听凭各营自决。
    -> ch3_gate

=== north ===
# scene:第三烽外
雪花在半空就消失不见。你伸手去接，掌心先多了一层水。
阿六敦跟在你身后，缩起脖子，抬手指向雾里的山脊：「那就是第三烽。
我阿爷说道，烽底下压着一根铁梁，前朝留下的，山塌了也没露出来。」
* 先问阿六敦：铁梁是什么
    ~ oral = true
    「我阿爷也没见过。他就见过那三道刻痕。」
    他说道，梁在烽底下，谁也没挖出来过。
    -> threshold
* [独自察看烽门]
    -> threshold
* 拒绝进入，原路回城 # cost:2
    -> return_home

=== return_home ===
# day:2
# arrive:huaishuo
-> ch2_gate

=== threshold ===
你走到烽门前。门上刻着三排年号，相隔各一年。门里只排了三盏灯。
* [确认越过门槛，每过一夜人间一年]
    # arrive:第三烽内
    ~ nights = 1
    # day:365
    # scene:第一夜 · 铁牌
    「下有铁梁，上有烽火。夜半叩墙三声者，勿应。」牌背夹了甲本残纸，依稀是「饭未」。
    -> second
* [回城，不进门]
    -> return_home

=== second ===
* [移开灶石，再守一夜（一年）]
    ~ nights = 2
    # day:365
    # scene:第二夜 · 木牍
    「遣卒二人往视，一人还。」灶灰下压着丙本。同一处，写的却是「饮未」。
    -> third
* [趁灯未灭出洞]
    -> outside

=== third ===
* [循刻痕守到第三夜（一年）]
    ~ nights = 3
    # day:365
    # scene:第三夜 · 石壁
    三道竖痕，中间一个圆。最深的一道里还嵌着新鲜的石屑。冻死的戍卒攥着半枚玉环。
    # item:t_jade,1
    -> ring
* [带木牍出洞]
    -> outside

=== ring ===
* {qi >= 1 && hp > 3} [以气试环（耗内息一，反噬伤气血三）]
    ~ qi = qi - 1
    ~ hp = hp - 3
    ~ ring_used = true
    环上浮出指纹，缺失了左手的小指。你低头看去，自己的手还好端端的。
    -> outside
* [收好玉环，出洞]
    -> outside

=== outside ===
{day >= 1700: -> epilogue_late}
# arrive:阴山南麓
# scene:阴山南麓
{nights == 1:
    ~ era = "525 · 孝昌元年 · 冬"
- else:
    {nights == 2:
        ~ era = "526 · 孝昌二年 · 冬"
    - else:
        ~ era = "527 · 孝昌三年 · 冬"
    }
}
烽门在身后合拢。山脚新立的界碑，落款是{524+nights}年。你在里头只过了{nights}夜。
* [向南麓行商打听这些年的事]
    # until:revolt
    过了一阵，终于等到一支南下的商队。
    行商说道，怀朔早已陷落，降户去了河北。上谷那面「{banner}」旗，是{leader}首先举起的。
    你跟着商队往南走。山外的路比记忆里窄，村口多了不少新坟。
    -> ch3_gate

=== ch3_gate ===
# await_chapter_question:ch3-refugees
-> refugees

=== refugees ===
# until:leftCity
{ch3_title_shown == false:
    ~ ch3_title_shown = true
    第三章 · 流民　孝昌二年（526）春。
}
# scene:第三章 · 流民
~ era = "526 · 孝昌二年 · 春"
开春的泥还没干。营与营之间隔着烧过的空地，风一吹，灰就起来了。
来人口述，孝昌二年正月，鲜于修礼起于定州左城。
{leader != "":上谷旧报写着「{cause}」。举「{banner}」旗的是{leader}。如今{commander}以「{standard}」为号发令。}
{place == "降户营":
    {cargo == "到营":去年领过粮的几户还在，能凑出一车人。|空锅边只剩半圈脚印。}
    {cargo == "截走":车夫看见你的手，转身叫人收起了粮袋。}
    {helped_ah:阿六敦的母亲从车上探出头。这一回，她给你留了个座。}
    -> camp
}
{place == "晋阳": -> shelter}
{place == "洛阳": -> petition}
过路人提到了几个村名，你一个也没去过。
* [在{place}给过路人指路]
    ~ response = "指路"
    -> change

=== camp ===
# scene:降户营
{camp_seen:
    营火还是那几堆，臂上的布条也还是脏的。
- else:
    ~ camp_seen = true
    营火在空地上排成一圈。各队臂上系着布条，用来认人。
    仓吏蹲在火边核名册，头也不抬。
}
* {voucher && not redeemed && cargo == "到营"} [凭营印兑粮券，再离营]
    ~ redeemed = true
    ~ voucher = false
    # item:food,1
    仓吏划去券角，只发一份。
    -> camp
* {escorted} [凭护送旧情，借车领人撤离]
    ~ response = "借车"
    车夫把缰绳递过来，和去年一样。这回车上坐的是人。
    -> change
* [在营中报上姓名，加入队伍]
    ~ response = "入营"
    -> change
* [独闯合围（必死，铁人将终止本局）]
    -> warning
* [解下布条，独自撤离]
    ~ response = "撤离"
    -> change

=== warning ===
* [确认赴死，结束本局]
    # death
    -> END
* [退回营中]
    -> camp

=== shelter ===
* 借棚接应旧部 # cost:1
    # day:1
    ~ response = "接应"
    来投的只带着半张旧旗。{receipt_read && cargo == "迟到":他们说道，迟来的那车粮救下了最后几家。}
    -> change
* [不作担保]
    ~ response = "不担保"
    -> change

=== petition ===
* {receipt_read} 出示回执，追问经手人 # cost:1
    # day:1
    ~ response = "驳报"
    折上写着全数，附页却短了一行。书吏另取一张纸，把领粮的户名补上。
    -> change
* [封还奏报]
    ~ response = "封还"
    -> change

=== change ===
# until:succession
{response == "借车":
    车夫把你们送到河滩。车上的人下来了，没有谁回头去看营地。
- else:
    {response == "入营":
        你报了姓名。管事的把你的名字写在一面旧旗的背面。
    - else:
        {response == "接应":
            旧部进了棚子，烤了半夜火。有人把半张旧旗叠好，塞进怀里。
        - else:
            {response == "驳报":
                附页递上去，领粮人的名字补全了。书吏没有再看你。
            - else:
                {response == "撤离":
                    你解下布条，一个人沿着河滩走出去。营火在身后越来越小。
                - else:
                    你没有担保，也没有留下名字。营门在身后关上。
                }
            }
        }
    }
}
八月的旧报记载，鲜于修礼死后，葛荣接掌其众。上谷的旧约，不能拿到新营里讨。
* [留在{place}，听往来消息]
    -> aftermath

=== aftermath ===
# until:heyin
# scene:河阴与河北
~ era = "528 · 武泰元年 · 四月"
528 年四月，河阴的消息到了。信上的名字，一行一行被墨涂去。
# until:ye
八月，葛荣围邺。过路的人把家书缝进衣襟。
# until:defeat
九月，滏口兵败，葛荣被擒。北来的人不再打旗，旧部各自散去。
{commander != "":末一张散营令上，署着{commander}的名，印却还是「{standard}」。}
{response == "入营":一同报过姓名的人，如今各走各的路。}
* [随流民走]
    ~ route = "流民"
    -> epilogue
* [替旧部守烽]
    ~ route = "守烽"
    -> epilogue
* [收拾行李南下]
    ~ route = "南下"
    -> epilogue

=== epilogue ===
# scene:六镇卷 · 尾声
~ era = "528 · 永安元年 · 秋"
你最后在{place}落笔，写下「{route}」二字。
{route == "守烽":
    往后许多年，你仍记得烽上那一夜的炭火。
- else:
    {route == "流民":
        你跟着人流走，脚底磨出的茧再没消下去。
    - else:
        你一路向南，把北方的雪留在了身后。
    }
}
{opening == "守烽":当年你也在烽上过过一夜。}
{helped_ah:破庙里那一家人，至少那一夜没有离散。}
{response == "借车":车夫送出去的人，在河滩上又搭起了棚子。}
{response == "接应":晋阳那间借来的棚子，后来成了旧部寄信的地方。}
{response == "驳报":洛阳那张附页上，终于有了领粮人的姓名。}
{escorted || receipt_read || witnessed:
    {cargo == "到营":封账前吃上那顿饭的人，活下来了一些。}
    {cargo == "迟到":晚到的粮，没能追回先走的几户。}
    {cargo == "截走":营中欠下的那笔粮，账上至今是空的。}
}
{nights > 0:那年山里的雪还没落地，人间已过了{nights}年。}
# volume_end
-> END

=== epilogue_late ===
# arrive:阴山南麓
~ route = "流民"
行商说滏口一战早已散了。你赶上的，只有扶老携幼的队伍。
-> epilogue
