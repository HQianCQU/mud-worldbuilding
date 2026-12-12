// 断天录 · 序章（M1）
// 变量用拼音，避免 ink 对中文标识符的兼容问题

VAR huiyin = 3
VAR caiji = 1
VAR danqi = 4
VAR shigu = 2
VAR xin = 2
VAR yi = 2
VAR zhinan = 1

VAR hp = 42
VAR maxhp = 42
VAR qi = 3
VAR maxqi = 10
VAR st = 6
VAR maxst = 10

VAR day = 0
VAR route = ""
VAR yinji = ""
VAR echo_iron = false
VAR echo_old = false

VAR ehp = 30
VAR emax = 30
VAR edist = 1
VAR rounds = 0

-> origin

=== origin ===
# scene:封面 · 三问
雪下到第三天，还没有停的意思。
你十六岁。你没去过洛阳，也没见过海。
* [怀朔军户孤儿]
    ~ danqi = danqi + 2
    ~ shigu = shigu - 1
    ~ yinji = "军户"
    -> q1
* [武川边民少年]
    ~ danqi = danqi + 1
    ~ huiyin = huiyin + 1
    ~ shigu = shigu - 2
    ~ yinji = "边民"
    -> q1
* [洛阳太学生]
    ~ yi = yi + 2
    ~ shigu = shigu + 1
    ~ danqi = danqi - 1
    ~ yinji = "太学生"
    -> q1

=== q1 ===
# scene:三问 · 一
城下有人叩门。你最先想到什么？
* [火]
    ~ danqi = danqi + 1
    -> q2
* [人]
    ~ huiyin = huiyin + 2
    -> q2
* [门]
    ~ zhinan = zhinan + 2
    -> q2

=== q2 ===
# scene:三问 · 二
老人说："咱守的不是边，是底下的梁。"你信吗？
* [信]
    ~ xin = xin + 2
    -> q3
* [疑]
    ~ yi = yi + 2
    -> q3
* [笑]
    ~ shigu = shigu + 1
    -> q3

=== q3 ===
# scene:三问 · 三
只能带一样走，你带什么？
* [刀]
    ~ danqi = danqi + 1
    -> night
* [粮]
    ~ huiyin = huiyin + 1
    -> night
* [一块石头]
    ~ zhinan = zhinan + 1
    ~ xin = xin + 1
    -> night
* [一本书]
    ~ yi = yi + 1
    ~ shigu = shigu + 1
    -> night

=== night ===
# scene:雪夜守夜
烽燧上只有四个人：你，阿六敦，队主斛律伏连，还有一个总在咳嗽的老卒。
火盆里的炭快没了。城下的风里，有声音。
* [侧耳听]
    ~ yi = yi + 1
    墙里有人数数。一、二、三……数到七，停了。过一会儿，又从头数。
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
队主从垛口往下看，没有说话。
* {danqi >= 4} [从城门缝里侧身出去]
    -> wall
* [回城，叫醒所有人]
    ~ st = st - 1
    号角响起来。这一夜，怀朔没有人再睡着。
    -> dawn
* [守在城头，等天亮]
    -> dawn

=== wall ===
# scene:墙根 · 铁柱
雪没过脚踝。墙根外三丈，一块黑地，干干的。
地上有三根铁柱，半截埋着，露出的一截全是霜。
* [读石板上的字]
    ~ zhinan = zhinan + 1
    ~ echo_iron = true
    你蹲下。石板露出半个面，刻的是更老的隶书：北门第二柱。天地相绝，勿启。
    -> wolf
* {yi >= 5} [把字拓下来]
    ~ yi = yi + 1
    ~ echo_iron = true
    你把纸按在石面上，用炭条一下一下地拓。字很深，拓出来是黑的。
    -> wolf
* {danqi >= 5} [伸手去摸铁柱]
    ~ danqi = danqi + 1
    铁柱冷得不像铁，像一块被冬天忘记的东西。你摸完，手指麻了很久。
    -> wolf
* [回城]
    -> dawn

=== wolf ===
# scene:狼
# combat:饿狼
雪地里，一只饿狼拖着半只羊，从墙根绕过来。
-> wolf_round

=== wolf_round ===
~ rounds = rounds + 1
{edist == 2: 狼退到十几步外，伏在雪里，没有走。}
{edist == 1: 狼在你五六步外，低着身子。}
{edist == 0: 狼就在你面前，热气喷在你手背上。}
* [出刀]
    ~ temp roll = RANDOM(1,20) + 6
    { roll >= 12:
        ~ temp dmg = 6 + RANDOM(0,3)
        ~ ehp = ehp - dmg
        刀落在它肩上。狼嚎了一声。你造成 {dmg} 点伤害。
    - else:
        你一刀劈空，雪沫溅起来。
    }
    -> wolf_check
* [持火逼退]
    { danqi >= 6:
        ~ edist = 1
        火把燎到它的毛，狼退了两步。
    - else:
        ~ hp = hp - 2
        火折子被风打灭了一半。
    }
    -> wolf_check
* {edist >= 1} [后退]
    ~ st = st - 1
    ~ edist = edist + 1
    你退了几步，脚陷进雪里。
    -> wolf_check
* {edist >= 2} [转身就跑]
    -> wolf_escape
* [喊人]
    ~ st = st - 1
    阿六敦从城头扔下一支火把，大喊了一声。
    狼看了看城头，退进黑地里。
    -> wolf_escape

=== wolf_check ===
{ ehp <= 0:
    -> wolf_win
}
{ rounds > 8:
    -> wolf_escape
}
{ edist < 2:
    ~ hp = hp - (4 + RANDOM(0,3))
    { hp <= 0:
        ~ hp = 1
        你眼前一黑，跪在雪里。狼听见城上的动静，叼着羊走了。
        -> wolf_escape
    }
    狼又扑了一次。
}
-> wolf_round

=== wolf_win ===
# combat_end
狼倒进雪里，抽了两下，不动了。
-> dawn

=== wolf_escape ===
# combat_end
# scene:狼 · 尾声
狼退进黑地里，回头看了你一眼。
那一眼不像是怕你，像是记住了你。
-> dawn

=== dawn ===
# scene:天亮
天快亮时，雪小了。
城下那三个人还缩在墙根，冻得像两块石头。
队主站在垛口，说："我阿爷说，咱守的不是边。边是给朝廷看的。"
他停了停。
"咱守的是底下那根梁。"
* [留下，守烽燧]
    ~ route = "守烽"
    -> chapter_end
* [追那三个人，问沃野的情形]
    ~ route = "流民"
    -> chapter_end
* [带阿六敦南下，去洛阳]
    ~ route = "南下"
    -> chapter_end

=== chapter_end ===
# scene:章末 · 纪年
# chapter_end
你这一夜，看见了不该看见的东西。
正光四年冬，六镇的火还没有烧过来，但雪已经不对了。
-> END
