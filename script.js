const $ = (id) => document.getElementById(id);
const doctors = {
  "Medicine": [{name:"ডা. আরিফ রহমান",time:"10:00 AM – 2:00 PM",fee:700}],
  "Cardiology": [{name:"ডা. নুসরাত জাহান",time:"4:00 PM – 8:00 PM",fee:900}],
  "Neurology": [{name:"ডা. মাহমুদ হাসান",time:"5:00 PM – 9:00 PM",fee:1000}],
  "Orthopedics": [{name:"ডা. সাদিয়া ইসলাম",time:"3:00 PM – 7:00 PM",fee:800}],
  "Child Specialist": [{name:"ডা. সামিউল ইসলাম",time:"6:00 PM – 9:00 PM",fee:600}],
  "Dermatology": [{name:"ডা. ফারহানা কবির",time:"11:00 AM – 3:00 PM",fee:750}]
};
const banglaDigits = value => String(value).replace(/\d/g, d => "০১২৩৪৫৬৭৮৯"[d]);
const today = new Date();
$("appointmentDate").min = today.toISOString().split("T")[0];
$("appointmentDate").value = today.toISOString().split("T")[0];
$("displayDate").textContent = today.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}).toUpperCase();

let baseFee = 700;
let nextToken = 14;
let currentSerial = 12;
let started = false;
let patients = [
  {token:"SAK-013",serial:13,name:"রোগী ১৩",hide:true,emergency:false,status:"waiting"},
  {token:"SAK-014",serial:14,name:"রোগী ১৪",hide:false,emergency:true,status:"waiting"},
  {token:"SAK-015",serial:15,name:"রোগী ১৫",hide:true,emergency:false,status:"waiting"},
  {token:"SAK-016",serial:16,name:"রোগী ১৬",hide:false,emergency:false,status:"waiting"},
  {token:"SAK-017",serial:17,name:"রোগী ১৭",hide:true,emergency:false,status:"waiting"},
  {token:"SAK-018",serial:18,name:"রোগী ১৮",hide:false,emergency:false,status:"waiting"}
];
let missed = [{token:"SAK-012",serial:12,name:"রোগী ১২",hide:true,emergency:false,status:"missed"}];

function updateChoiceCards(){
  document.querySelectorAll(".choice-card").forEach(card => {
    card.classList.toggle("selected", card.querySelector("input").checked);
  });
}
document.querySelectorAll('input[name="serviceType"]').forEach(input => input.addEventListener("change", () => {
  updateChoiceCards();
  $("clinicField").hidden = input.value !== "clinic";
}));
$("departmentSelect").addEventListener("change", () => {
  const dept = $("departmentSelect").value;
  $("doctorSelect").innerHTML = '<option value="">ডাক্তার নির্বাচন করুন</option>';
  (doctors[dept] || []).forEach((doctor, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = doctor.name;
    $("doctorSelect").appendChild(option);
  });
  $("doctorInfo").querySelector("strong").textContent = "ডাক্তারের সময় এখানে দেখাবে";
  $("doctorInfo").querySelector("small").textContent = "ডাক্তার নির্বাচন করুন";
  $("baseFee").textContent = "—";
  baseFee = 0; updateFee();
});
$("doctorSelect").addEventListener("change", () => {
  const dept = $("departmentSelect").value;
  const doctor = (doctors[dept] || [])[Number($("doctorSelect").value)];
  if(!doctor) return;
  baseFee = doctor.fee;
  $("doctorInfo").querySelector("strong").textContent = doctor.name;
  $("doctorInfo").querySelector("small").textContent = "Visiting Time: " + doctor.time;
  $("baseFee").textContent = "৳" + doctor.fee;
  updateFee();
});
$("emergencyCheck").addEventListener("change", updateFee);
function updateFee(){
  const total = baseFee + ($("emergencyCheck").checked ? 300 : 0);
  $("totalFee").textContent = "৳" + total;
}
function render(){
  const waiting = patients.filter(p=>p.status==="waiting");
  const emergency = waiting.filter(p=>p.emergency);
  const normal = waiting.filter(p=>!p.emergency);
  const ordered = [...emergency,...normal];
  const next = ordered[0];
  $("doctorCurrent").textContent = banglaDigits(currentSerial);
  $("displayCurrent").textContent = banglaDigits(currentSerial);
  $("doctorNext").textContent = next ? banglaDigits(next.serial) : "—";
  $("displayNext").textContent = next ? banglaDigits(next.serial) : "—";
  $("doctorWaiting").textContent = banglaDigits(waiting.length);
  $("waitingCount").textContent = banglaDigits(waiting.length) + " জন অপেক্ষমাণ";
  $("missedCount").textContent = banglaDigits(missed.length);
  $("queueList").innerHTML = "";
  if(!ordered.length) $("queueList").innerHTML = '<p class="empty-state">এখন কোনো অপেক্ষমাণ রোগী নেই।</p>';
  ordered.forEach(p => {
    const row = document.createElement("div");
    row.className = "patient-row" + (p.emergency ? " emergency" : "");
    row.dataset.token = p.token;
    const name = p.hide ? "নাম গোপন রাখা হয়েছে" : p.name;
    row.innerHTML = `<span class="patient-token">${banglaDigits(p.serial)}</span><span class="patient-details"><strong>${escapeHTML(name)}</strong><small>${p.emergency ? "Emergency Priority" : "সাধারণ Appointment"} · ${p.token}</small></span>${p.emergency ? '<span class="emergency-label">EMERGENCY</span>' : ''}<button class="miss-btn" type="button">Missed ↗</button>`;
    row.querySelector(".miss-btn").addEventListener("click",()=>markMissed(p.token));
    addSwipe(row,p.token);
    $("queueList").appendChild(row);
  });
  $("missedList").innerHTML = "";
  if(!missed.length) $("missedList").innerHTML = '<p class="empty-state">এখনো কোনো রোগী Missed হয়নি।</p>';
  missed.forEach(p=>{
    const row=document.createElement("div");row.className="missed-row";
    row.innerHTML=`<span><strong>${banglaDigits(p.serial)} · ${escapeHTML(p.name)}</strong><br><small>${p.token}</small></span><span>Missed</span>`;
    $("missedList").appendChild(row);
  });
}
function escapeHTML(value){
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function addSwipe(row,token){
  let startX=0;
  row.addEventListener("touchstart",e=>{startX=e.changedTouches[0].screenX;},{passive:true});
  row.addEventListener("touchend",e=>{
    const delta=e.changedTouches[0].screenX-startX;
    if(delta>65) markMissed(token);
  },{passive:true});
}
function markMissed(token){
  const index=patients.findIndex(p=>p.token===token);
  if(index<0)return;
  const [patient]=patients.splice(index,1);
  patient.status="missed";missed.push(patient);render();
}
$("startBtn").addEventListener("click",()=>{
  started=true;$("startBtn").textContent="● Started";$("startBtn").classList.add("started");
});
$("nextBtn").addEventListener("click",()=>{
  if(!started){$("startBtn").focus();$("startBtn").classList.add("started");$("startBtn").textContent="আগে Start চাপুন";return;}
  const waiting=patients.filter(p=>p.status==="waiting");
  const emergency=waiting.find(p=>p.emergency);
  const next=emergency || waiting[0];
  if(!next){alert("এখন কোনো অপেক্ষমাণ রোগী নেই।");return;}
  currentSerial=next.serial;
  patients=patients.filter(p=>p.token!==next.token);
  render();
});
$("bookingForm").addEventListener("submit",e=>{
  e.preventDefault();
  const name=$("patientName").value.trim();
  const phone=$("patientPhone").value.trim();
  const dept=$("departmentSelect").value;
  const doctor=$("doctorSelect").value;
  const clinic=$("clinicSelect").value;
  const type=document.querySelector('input[name="serviceType"]:checked').value;
  if(type==="clinic"&&!clinic){alert("ক্লিনিক নির্বাচন করুন।");$("clinicSelect").focus();return;}
  if(!dept||doctor===""){alert("বিভাগ ও ডাক্তার নির্বাচন করুন।");return;}
  if(!name){alert("রোগীর নাম লিখুন।");$("patientName").focus();return;}
  if(!/^01[3-9]\d{8}$/.test(phone)){alert("সঠিক ১১ সংখ্যার বাংলাদেশি মোবাইল নম্বর দিন।");$("patientPhone").focus();return;}
  const selectedDoctor=doctors[dept][Number(doctor)];
  const token="SAK-"+String(nextToken).padStart(3,"0");
  const patient={token,serial:nextToken,name,hide:$("hideNameCheck").checked,emergency:$("emergencyCheck").checked,status:"waiting"};
  patients.push(patient);
  const fee=baseFee+($("emergencyCheck").checked?300:0);
  $("confirmation").hidden=false;
  $("confirmation").innerHTML=`<h3>✓ Demo Appointment তৈরি হয়েছে!</h3><p><b>Token:</b> ${token} &nbsp; | &nbsp; <b>Serial:</b> ${banglaDigits(nextToken)} &nbsp; | &nbsp; <b>Doctor:</b> ${escapeHTML(selectedDoctor.name)} &nbsp; | &nbsp; <b>Fee:</b> ৳${fee}${patient.emergency?" · Emergency Priority":""}</p><p>মনিটরে ${patient.hide?"শুধু Serial Number":"নাম ও Serial Number"} দেখানোর সেটিং রাখা হয়েছে।</p>`;
  nextToken++;render();$("bookingForm").reset();$("appointmentDate").value=today.toISOString().split("T")[0];$("hideNameCheck").checked=true;$("clinicField").hidden=true;document.querySelector('input[name="serviceType"][value="chamber"]').checked=true;updateChoiceCards();$("doctorSelect").innerHTML='<option value="">আগে বিভাগ নির্বাচন করুন</option>';baseFee=0;updateFee();
});
$("recoveryForm").addEventListener("submit",e=>{
  e.preventDefault();
  const token=$("recoveryToken").value.trim().toUpperCase();
  const index=missed.findIndex(p=>p.token.toUpperCase()===token);
  if(index<0){$("recoveryMessage").textContent="এই Token Missed Queue-তে পাওয়া যায়নি। Token ঠিক আছে কি না দেখুন।";return;}
  const [patient]=missed.splice(index,1);
  const maxSerial=patients.reduce((max,p)=>Math.max(max,p.serial),currentSerial);
  patient.serial=maxSerial+3;patient.status="waiting";patient.recovered=true;
  patients.push(patient);
  $("recoveryMessage").textContent=`সফল! ${patient.token} Queue-তে ফিরেছে। Demo-তে ২ জন সাধারণ রোগীর পরে সিরিয়াল দেওয়া হয়েছে।`;
  $("recoveryToken").value="";render();
});
if(window.QRCode){
  const qrUrl=location.href.split("#")[0]+"#recovery";
  new QRCode($("qrcode"),{text:qrUrl,width:92,height:92,colorDark:"#102c40",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});
}
render();
