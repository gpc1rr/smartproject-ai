/* SmartProject AI: bilingual rule engine.
   Each rule adds a weight (risk), days (delay) and one action. Score = 100 * (1 - product of (1 - weight)). */
const B = (en, ar) => ({en, ar});
/* ---------- Rule engine: each trigger adds risk, days and one action ---------- */
const PM=B('Project Manager','مدير المشروع'),HSE=B('HSE Manager','مدير السلامة'),CM=B('Construction Manager','مدير الإنشاءات'),PR=B('Procurement Lead','مسؤول المشتريات'),TL=B('Technical Lead','القائد التقني'),PL=B('Planning Engineer','مهندس التخطيط');
const NOW=B('Immediately','فورًا'),TD=B('Today','اليوم'),H24=B('Within 24 hours','خلال 24 ساعة'),H48=B('Within 48 hours','خلال 48 ساعة');
const act=(o,own,when)=>({...o,own,when});
const CAT={hse:B('HSE & Permit Compliance','السلامة والتصاريح'),it:B('Technology & Quality','التقنية والجودة'),cost:B('Budget & Cost','الميزانية والتكاليف'),sco:B('Scope & Requirements','النطاق والمتطلبات'),sch:B('Schedule & Delivery','الجدول والتسليم'),
wx:B('HSE & Weather Compliance','السلامة والأحوال الجوية'),sup:B('Supply Chain & Logistics','التوريد واللوجستيات'),des:B('Design & Approvals','التصميم والاعتمادات'),res:B('Resources & Productivity','الموارد والإنتاجية'),ok:B('Routine Monitoring','متابعة اعتيادية')};
const BAD='(without|missing|expired|lacks?|lacking|no|absent|outdated|بدون|غياب|عدم|منتهي|نقص|دون)';
const R = [
{id:'inc',re:/injur|accident|collapse|\bfire\b|fatal|إصاب|حادث|انهيار|حريق/i,w:.72,d:3,c:'hse',n:B('Incident reported','بلاغ حادث'),s:act(B('Stop work in the affected area, account for every worker and preserve the scene for investigation.','أوقف العمل في المنطقة المتأثرة، وتأكد من سلامة جميع العاملين، وحافظ على الموقع للتحقيق.'),HSE,NOW)},
{id:'per',re:new RegExp(BAD+'[^.؛;]{0,30}(permit|clearance|تصريح|تصاريح)','i'),w:.5,d:1,c:'hse',n:B('Permit gap','نقص في التصريح'),s:act(B('Stop the excavation until the utility owner issues an updated clearance permit and it is posted at the work face.','أوقف الأعمال حتى تصدر الجهة المالكة للمرفق تصريحًا محدّثًا ويُعلّق في موقع العمل.'),HSE,NOW)},
{id:'edg',re:new RegExp(BAD+'[^.؛;]{0,30}(edge|guard ?rail|harness|fall protection|حماية|حواجز)|unsafe scaffold','i'),w:.45,d:.5,c:'hse',n:B('Fall hazard','خطر سقوط'),s:act(B('Install guardrails and barricades around the open edge, then have a competent person inspect and sign off.','ركّب الحواجز حول الحافة المكشوفة، ثم يفحصها شخص مختص ويوقّع على سلامتها.'),CM,NOW)},
{id:'utl',re:/utilit|excavat|trench|gas line|live cable|حفر|مرافق|كابل/i,w:.5,d:.5,c:'hse',n:B('Work near utilities','عمل قرب المرافق'),s:act(B('Locate and mark the utility line with a survey scan, and hand-dig inside the exclusion zone.','حدّد مسار خط المرافق بالمسح الكاشف وضع علامات عليه، واحفر يدويًا داخل منطقة الحظر.'),CM,B('Before restart','قبل الاستئناف'))},
{id:'con',re:/concrete|\bpour|خرسان|صب\s/i,w:.2,d:1,c:'wx',n:B('Concrete works','أعمال خرسانة'),s:act(B('Shift the concrete pour to 1:00–5:00 AM to stay clear of the midday sun ban and peak heat.','انقل صب الخرسانة إلى الفترة من 1:00 إلى 5:00 صباحًا لتفادي حظر الظهيرة وذروة الحرارة.'),CM,TD)},
{id:'ban',re:/midday|noon|sun.?ban|الظهيرة|حظر العمل/i,w:.4,d:1,c:'wx',n:B('Midday work ban','حظر العمل وقت الظهيرة'),s:act(B('Clear crews from direct sun between 12:00 and 3:00 PM (15 June to 15 September) and reissue the shift roster.','أوقف العمل تحت الشمس من 12:00 إلى 3:00 ظهرًا (من 15 يونيو إلى 15 سبتمبر) وأعد إصدار جدول الورديات.'),HSE,TD)},
{id:'cra',re:/\bcrane|lifting|رافع/i,w:.2,d:1,c:'wx',n:B('Lifting operations','أعمال الرفع'),s:act(B('Keep the crane parked and secured. Resume lifting only when wind is below the manufacturer limit and it passes inspection.','أبقِ الرافعة متوقفة ومؤمّنة، ولا تستأنف الرفع إلا عند انخفاض الرياح عن حد الشركة المصنّعة واجتياز الفحص.'),CM,NOW)},
{id:'dus',re:/sand ?storm|\bdust|high wind|strong wind|عاصف|غبار|رياح/i,w:.25,d:1,c:'wx',n:B('Dust storm','عاصفة رملية'),s:act(B('Secure loose materials and facade panels, and move crews to indoor MEP and fit-out tasks.','ثبّت المواد السائبة وألواح الواجهات، وحوّل الفرق إلى الأعمال الداخلية والكهروميكانيكية.'),CM,TD)},
{id:'mat',re:/shipment|\bport\b|customs|procure|\bsteel\b|rebar|material|شحن|ميناء|جمارك|توريد|حديد/i,w:.2,d:2.5,c:'sup',n:B('Material supply','توريد المواد'),s:act(B('Escalate port clearance with the freight agent, and resequence the work that depends on this material.','صعّد التخليص مع وكيل الشحن، وأعد ترتيب الأعمال المعتمدة على هذه المواد.'),PR,H24)},
{id:'des',re:/\brfi\b|drawing|design (change|approval|clash)|clash|مخطط|تعارض تصميم|اعتماد/i,w:.3,d:2,c:'des',n:B('Design information','معلومات التصميم'),s:act(B('Call a design coordination meeting and agree a dated response for each open RFI and drawing.','اعقد اجتماع تنسيق تصميم، وحدد موعد رد لكل طلب معلومات ومخطط مفتوح.'),PM,H48)},
{id:'sec',re:/breach|hacked|ransom|data leak|vulnerab|اختراق|تسريب بيانات|ثغر/i,w:.6,d:2,c:'it',n:B('Security exposure','ثغرة أمنية'),s:act(B('Isolate the affected system, rotate its credentials and bring in the security team before any release.','اعزل النظام المتأثر، وغيّر بيانات الدخول، وأشرك فريق الأمن السيبراني قبل أي إطلاق.'),TL,NOW)},
{id:'out',re:/outage|server (is )?down|downtime|crash|تعطل|انقطاع الخدمة/i,w:.4,d:1,c:'it',n:B('Service outage','انقطاع الخدمة'),s:act(B('Restore service from the last stable version, then record the root cause and a prevention step.','استعد الخدمة من آخر نسخة مستقرة، ثم وثّق السبب الجذري وإجراء المنع.'),TL,NOW)},
{id:'bug',re:/\bbugs?\b|defect|\buat\b|failed test|خطأ برمجي|أخطاء برمجية|عيوب/i,w:.3,d:2,c:'it',n:B('Failed testing','تعثر الاختبارات'),s:act(B('Triage open defects by severity, fix the blockers first and rerun acceptance testing.','صنّف العيوب المفتوحة حسب الخطورة، وعالج المعطِّلة أولًا، ثم أعد اختبار القبول.'),TL,H24)},
{id:'int',re:/\bapi\b|integration|third.?party|تكامل|ربط تقني/i,w:.3,d:2,c:'it',n:B('System integration','التكامل التقني'),s:act(B('Hold a joint session with the integration partner and agree a tested fallback for launch.','اعقد جلسة مشتركة مع الجهة المزودة للربط، واتفقا على بديل مجرَّب للإطلاق.'),TL,H48)},
{id:'sco',re:/scope (creep|change)|new requirement|change request|تغيير النطاق|متطلبات جديدة|طلب تغيير/i,w:.35,d:3,c:'sco',n:B('Scope change','تغيّر النطاق'),s:act(B('Log each new requirement as a change request with its cost and time impact, and defer what is not essential.','سجّل كل متطلب جديد كطلب تغيير مع أثره على التكلفة والوقت، وأجّل غير الضروري.'),PM,H48)},
{id:'bud',re:/over ?budget|(budget|cost) overrun|cash flow|unpaid|تجاوز الميزانية|تجاوز التكلفة|تدفق نقدي/i,w:.35,d:1,c:'cost',n:B('Budget pressure','ضغط على الميزانية'),s:act(B('Freeze non-essential spending and present a revised cost forecast for approval.','أوقف المصروفات غير الضرورية، وقدّم توقعًا معدّلًا للتكاليف للاعتماد.'),PM,H48)},
{id:'ven',re:/vendor|subcontractor|\bvenue|المورد|مقاول|القاعة/i,w:.25,d:2,c:'sup',n:B('Vendor dependency','اعتماد على مورد'),s:act(B('Set a written response deadline for the vendor and confirm a ready alternative.','حدد للمورد مهلة رد كتابية، وأكّد وجود بديل جاهز.'),PR,H24)},
{id:'key',re:/resign|key (person|engineer|developer|staff)|sick leave|استقال|موظف رئيسي/i,w:.35,d:3,c:'res',n:B('Key person risk','غياب عنصر رئيسي'),s:act(B('Start a handover now, name a deputy and document the critical knowledge.','ابدأ التسليم الآن، وعيّن بديلًا، ووثّق المعلومات الحرجة.'),PM,H24)},
{id:'app',re:/approval|sign.?off|awaiting|موافقة|بانتظار/i,w:.25,d:2,c:'des',n:B('Pending approval','اعتماد معلّق'),s:act(B('Escalate the decision to the approver with one recommended option and a final date.','ارفع القرار لصاحب الصلاحية مع خيار واحد موصى به وتاريخ نهائي.'),PM,TD)},
{id:'lab',re:/manpower|labou?r|shortage|absentee|understaff|عمالة|نقص العمال/i,w:.3,d:2,c:'res',n:B('Manpower gap','نقص العمالة'),s:act(B('Move crews from activities with float and confirm extra manpower with the subcontractor.','انقل الفرق من الأنشطة ذات المرونة الزمنية، وأكّد العمالة الإضافية مع مقاول الباطن.'),CM,H24)},
{id:'del',re:/delay|\blate\b|behind schedule|postpone|تأخ|متأخر/i,w:.23,d:.5,c:'sch',n:B('Schedule delay','تأخر في الموعد'),s:act(B('Get the revised date in writing and prepare a second approved supplier or fallback option.','احصل على الموعد المعدّل كتابيًا، وجهّز موردًا معتمدًا ثانيًا أو خيارًا بديلًا.'),PM,TD)},
{id:'hot',re:/\bheat|\bhot\b|\btemp|حرار/i,w:.4,d:.5,c:'wx',n:B('Extreme heat','حرارة شديدة'),s:act(B('Start a work-rest rotation with shaded rest areas, cold water and heat-stress checks.','طبّق تناوب العمل والراحة مع مناطق مظللة ومياه باردة وفحوص للإجهاد الحراري.'),HSE,TD)}];
const FILL=[act(B('Update the look-ahead schedule and confirm any critical path impact.','حدّث الجدول الاستشرافي وتأكد من أي أثر على المسار الحرج.'),PL,H24),act(B('Log the item in the risk register with an owner and review date.','سجّل البند في سجل المخاطر مع تحديد المسؤول وموعد المراجعة.'),PM,H24),act(B('Brief the team at the next meeting and record the agreed actions.','أطلع الفريق في الاجتماع القادم وسجّل الإجراءات المتفق عليها.'),PM,H48)];

function engine(raw){
  const t = raw.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
  const deg = t.match(/(\d{2})(?:\.\d)?\s*(?:°|º|c\b|deg|درجة|مئوية)/i);
  const hit = R.filter(r => {
    const m = r.re.exec(t); if (!m) return false;
    if (r.id === 'hot' && deg && +deg[1] < 40) return false;
    // "no delay", "not late", "لا يوجد تأخير" are good news
    return ['per','edg'].includes(r.id) || !/(\bno|\bnot|\bzero|\bwithout|لا يوجد|بدون|دون)\s+(\S+\s+)?$/i.test(t.slice(0, m.index));
  });
  const dd = t.match(/(\d+)\s*(?:-\s*)?(?:days?\b|يوم|أيام)/i) || (/يومين/.test(t) ? [0,2] : null);
  const wk = t.match(/(\d+)\s*(?:-\s*)?(?:weeks?\b|أسبوع|أسابيع)/i);
  const slip = hit.some(r => r.id === 'del') ? Math.min(60, wk ? wk[1]*7 : dd ? +dd[1] : 0) : 0;
  let keep = 1, days = 0, cats = {};
  for (const r of hit){
    const w = r.id === 'del' && slip ? Math.min(.6, .23 + slip*.03) : r.w;
    keep *= 1 - w; days += r.d; cats[r.c] = (cats[r.c]||0) + w;
  }
  const score = hit.length ? Math.max(18, Math.min(96, Math.round((1-keep)*100))) : 12;
  const cat = CAT[Object.keys(cats).sort((a,b) => cats[b]-cats[a])[0] || 'ok'];
  const n = hit.map(r => r.n), two = [...hit].sort((a,b) => b.w-a.w).slice(0,2).map(r => r.n);
  return {score, days: Math.max(slip, Math.round(days)), cat, trg:n, src:'rules',
    steps:[...hit.map(r => r.s), ...FILL].slice(0,3),
    head: two.length > 1 ? B(two[0].en+' and '+two[1].en.toLowerCase()+' need action',two[0].ar+' و'+two[1].ar+': يلزم التدخل')
      : two.length ? B(two[0].en+' needs follow-up',two[0].ar+': تلزم المتابعة') : B('No known risk trigger in this note','لا مؤشرات خطر معروفة في هذه الملاحظة')};
}

