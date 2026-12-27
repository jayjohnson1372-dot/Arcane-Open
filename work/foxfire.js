// An alternate nine for Pine Hollow. Each pair uses the same tee, pin,
// yard scale and green template. The fairways and hazards are independent.
function foxfireSurvey(){
 const line=pts=>pts.map(p=>p.join(',')).join(' ')
 const lane=(...rows)=>line(rows.map(([x,y,r])=>[x-r,y]).concat(rows.reverse().map(([x,y,r])=>[x+r,y])))
 function pond(x,y,w,h,a=0,k=0){
  return line(Array.from({length:18},(_,i)=>{
   const t=i*TAU/18,f=1+.073*sin(3*t+k)+.031*cos(5*t+.3)
   return [round(x+(cos(a)*w*cos(t)-sin(a)*h*sin(t))*f),round(y+(sin(a)*w*cos(t)+cos(a)*h*sin(t))*f)]
  }))
 }
 const strips=[
  ['The Narrows','The western bank is broad. The east islet sets up a shorter approach.',
   [lane([485,163,54],[425,365,107],[312,582,132],[222,817,106],[299,1008,119],[434,1275,135],[435,1470,62]),
    pond(615,780,107,123,-.13),pond(563,433,77,90)],
   [pond(581,797,273,275,-.4),pond(164,461,106,140)],
   [pond(403,1049,51,85,.51),pond(351,458,56,43),pond(567,247,42,79,-.32)],
   [[336,859],[449,533],[529,809],[515,1209]],
   ['West bank',[276,948],[330,545]],['East islet',[620,788],[553,430]],[614,771]],
  ['The Heron’s Tail','The inlet hides a narrow landing beyond the stand of pines.',
   [lane([262,151,62],[245,314,107],[349,501,77],[577,691,126],[647,957,146],[571,1226,125],[553,1473,62]),
    pond(310,807,77,131,.24)],
   [pond(246,863,232,382,-.43),pond(641,386,152,183)],
   [pond(173,279,60,69,-.5),pond(451,607,86,41,.9),pond(702,990,52,79)],
   [[575,1040],[488,776],[342,838],[261,679]],
   ['High hook',[583,872],[382,537]],['Sunken shelf',[310,825]],[317,824]],
  ['The Keyhole','Take the dogleg west or thread the opening between the four firs.',
   [lane([454,160,63],[391,339,163],[241,578,121],[241,869,108],[359,1132,135],[452,1382,87],[459,1470,49]),
    lane([492,334,71],[540,550,101],[523,779,102],[486,1041,70],[422,1207,60])],
   [pond(386,759,87,216,.015),pond(715,527,100,210)],
   [pond(235,473,80,44,-.5),pond(309,888,49,82),pond(477,1125,61,29,-.6)],
   [[444,879],[583,869],[469,554],[621,611],[355,325]],
   ['Open bend',[237,897],[284,526]],['Fir gate',[520,800],[540,534]],[513,726]],
  ['Kinglet Steps','Two small meadows let shorter clubs cross the lake in stages.',
   [lane([532,116,84],[524,209,153],[555,318,100]),pond(227,603,143,158,-.32),
    lane([265,966,94],[326,1150,163],[352,1430,111])],
   [pond(462,602,418,575,.08)],
   [pond(399,214,62,90),pond(279,713,74,34,-.14),pond(517,1184,73,82)],
   [[150,622],[313,985]],
   ['Lower step',[208,561]],['All water'],[212,548]],
  ['Forked Lightning','The east fairway curls beyond the brook. Watch the oak at its mouth.',
   [lane([381,135,67],[356,283,155],[233,480,106],[225,740,110],[334,952,148],[492,1175,148],[545,1470,71]),
    lane([496,347,54],[626,538,104],[608,826,110],[583,1071,84])],
   [pond(437,638,168,333,-.14),pond(740,1137,99,216,-.19)],
   [pond(265,269,47,78,.38),pond(193,848,124,47,.7),pond(544,845,35,94,.25),pond(397,1002,53,52)],
   [[591,1109,'broad'],[307,649],[300,436],[492,376]],
   ['West reach',[295,884],[235,512]],['East fork',[634,784],[557,449]],[651,691]],
  ['Coin Garden','The center patch offers a direct approach between two sand banks.',
   [lane([412,146,79],[349,345,132],[249,572,132],[172,843,87],[261,1128,139],[315,1359,101],[291,1470,51]),
    pond(489,787,105,119,.03),pond(656,536,109,118,.14)],
   [pond(563,769,312,367,-.37)],
   [pond(294,613,69,121,-.35),pond(295,992,53,90,.24),pond(441,744,33,46,.12),pond(532,855,29,37),pond(477,286,49,66)],
   [[309,1162],[124,753],[291,413],[355,376]],
   ['Around the lake',[187,874],[216,570]],['Coin garden',[485,792]],[488,792]],
  ['Otter’s Ladder','An island chain leads to the green. The longer southern bend stays on land.',
   [lane([292,141,63],[351,309,112],[561,509,160],[672,790,128],[611,1016,112],[482,1196,153],[316,1452,63]),
    pond(268,826,92,111,.12),pond(326,562,81,78)],
   [pond(304,800,251,346,.05),pond(657,1259,127,108,-.36)],
   [pond(299,305,54,39,.24),pond(658,645,80,60,.5),pond(594,971,94,45,-.32),pond(319,792,27,44)],
   [[518,551],[657,1101],[399,1074],[452,1207]],
   ['Shore walk',[617,1012],[612,574]],['Stepping stones',[252,832],[316,531]],[248,829]],
  ['Vesper Pool','A raised shelf makes a fine layup. The angle from the tee is deceptively tight.',
   [lane([460,125,91],[450,239,190],[429,438,113]),pond(640,795,169,183),
    lane([394,1153,88],[365,1306,189],[386,1469,80])],
   [pond(275,778,257,331,-.1),pond(658,518,182,142,-.2)],
   [pond(567,305,62,97,.21),pond(635,932,115,49),pond(178,1187,83,103,.37)],
   [[411,371],[511,887],[623,620]],
   ['High shelf',[764,884]],['Pool crossing'],[764,884]],
  ['The Gilded Road','Follow the fairway east or take the narrow route beside the hidden shrine.',
   [lane([583,159,53],[628,335,112],[683,542,96],[648,798,144],[517,989,104],[509,1185,134],[342,1468,65]),
    lane([466,343,49],[337,475,77],[295,683,87],[223,902,83],[218,1127,73])],
   [pond(431,684,184,328,.15),pond(726,1213,113,167,.32)],
   [pond(290,532,61,42),pond(419,368,54,34),pond(582,896,46,93,.32),pond(560,1138,59,64),pond(587,354,38,59)],
   [[316,835],[611,665],[703,399],[436,1297],[165,818]],
   ['Sunlit bank',[528,1079],[686,650],[643,354]],['Shrine path',[219,919],[298,630],[376,417]],[227,917]]
 ]
 return hollowSurvey().map((b,i)=>{
  const [name,hint,fields,lakes,traps,gates,safe,cut,gift]=strips[i]
  const {par}=b
  const guard=gates.map(([x,y,p='ridgePine'])=>[p,x,y,par===3?61:36,par===3?11:16])
  return {...b,foxfire:true,origin:b.name,name,hint,fields,lakes,traps,guard,rule:name,gift,
   ledge:[1,3,7].includes(i),lines:[[safe[0],hint,...safe.slice(1)],[cut[0],'Take the shorter line and check the landing odds.',...cut.slice(1)]]}
 })
}
