let ratePerHour = 5000
let timers = {}
let seconds = {}
let foodOrders = {}
let income = 0
let activePC = 0
let totalFoodSold = 0
let chartData=[]
let chartLabels=[]
let maxTime = {}

if(localStorage.getItem("login")!=="true"){

window.location="login.html"

}
let container = document.getElementById("pcContainer")

let radar = document.getElementById("radarGrid")

for(let i=1;i<=10;i++){

radar.innerHTML+=`
<div class="radar-dot" id="radar${i}">
PC ${i}
</div>
`

container.innerHTML+=`

<div class="pc-card">

<h3>PC ${i}</h3>

<p>Status: <span id="status${i}" class="status-free">Kosong</span></p>

<select id="paket${i}" class="paket">
<option value="3600">Paket 1 Jam</option>
<option value="7200">Paket 2 Jam</option>
<option value="10800">Paket 3 Jam</option>
<option value="18000">Paket Malam</option>
</select>

<p>Waktu: <span id="time${i}">00:00:00</span></p>

<p>Biaya: Rp <span id="cost${i}">0</span></p>

<p>Makanan: Rp <span id="food${i}">0</span></p>

<div class="progress">
<div id="bar${i}" class="bar"></div>
</div>

<button onclick="startPC(${i})">Mulai</button>
<button onclick="stopPC(${i})">Selesai</button>
<button class="reset" onclick="resetPC(${i})">Reset</button>

</div>
`

seconds[i]=0
foodOrders[i]=0
}

function startPC(pc){

let paket = parseInt(document.getElementById("paket"+pc).value)
document.getElementById("radar"+pc).classList.add("radar-active")

maxTime[pc] = paket

document.getElementById("status"+pc).innerText="Dipakai"
document.getElementById("status"+pc).className="status-busy"

activePC++
document.getElementById("activePC").innerText=activePC

timers[pc]=setInterval(()=>{

seconds[pc]++

let percent = Math.min((seconds[pc] / maxTime[pc]) * 100,100)
document.getElementById("bar"+pc).style.width = percent+"%"

let h=Math.floor(seconds[pc]/3600)
let m=Math.floor((seconds[pc]%3600)/60)
let s=seconds[pc]%60

document.getElementById("time"+pc).innerText=
`${h.toString().padStart(2,"0")}:${m.toString().padStart(2,"0")}:${s.toString().padStart(2,"0")}`

let cost=(seconds[pc]/3600)*ratePerHour

document.getElementById("cost"+pc).innerText=Math.floor(cost)

if(seconds[pc] >= maxTime[pc]){

stopPC(pc)
showNotification("Waktu PC "+pc+" habis")

}

},1000)

addLog("PC "+pc+" mulai paket "+paket+" detik")
showNotification("PC "+pc+" aktif")

}

function stopPC(pc){

clearInterval(timers[pc])

let cost=parseInt(document.getElementById("cost"+pc).innerText)
let food=foodOrders[pc]
document.getElementById("radar"+pc).classList.remove("radar-active")

income+=cost+food

document.getElementById("income").innerText="Rp "+income

document.getElementById("status"+pc).innerText="Kosong"
document.getElementById("status"+pc).className="status-free"
document.getElementById("status"+pc).className="status-finish"

activePC--
document.getElementById("activePC").innerText=activePC

addLog("PC "+pc+" selesai | total Rp "+(cost+food))
addReport(pc,cost+food)

showNotification("PC "+pc+" selesai")
updateChart(income)
updateChart(cost+food)
updateStats()
}

function addReport(pc,total){

let table=document.getElementById("reportTable")

let row=document.createElement("tr")

let time=new Date().toLocaleTimeString()

row.innerHTML=`

<td>${time}</td>
<td>PC ${pc}</td>
<td>Rp ${total}</td>

`

table.appendChild(row)

}

function resetPC(pc){

clearInterval(timers[pc])

seconds[pc]=0
foodOrders[pc]=0

document.getElementById("time"+pc).innerText="00:00:00"
document.getElementById("cost"+pc).innerText="0"
document.getElementById("food"+pc).innerText="0"

}

function orderFood(){

let price=parseInt(document.getElementById("food").value)
let qty=parseInt(document.getElementById("qty").value)
let pc=parseInt(document.getElementById("pcNumber").value)

if(!pc || pc>10){
showNotification("PC tidak valid")
return
}

if(!qty || qty<=0){
showNotification("Jumlah tidak valid")
return
}

let total=price*qty

foodOrders[pc]+=total
totalFoodSold+=total

document.getElementById("food"+pc).innerText=foodOrders[pc]

let list=document.getElementById("orderList")

let item=document.createElement("li")

item.innerHTML=`
<span>PC ${pc}</span>
<b>Rp ${total}</b>
`   

list.appendChild(item)

addLog("Order PC "+pc+" Rp "+total)

showNotification("Pesanan masuk dari PC "+pc)

}
function quickFood(name,price){

let pc=parseInt(document.getElementById("pcNumber").value)
let qty=parseInt(document.getElementById("qty").value)

if(!pc || pc>10){
showNotification("PC tidak valid")
return
}

if(!qty || qty<=0){
showNotification("Masukkan jumlah")
return
}

let total=price*qty

foodOrders[pc]+=total
totalFoodSold+=total

document.getElementById("food"+pc).innerText=foodOrders[pc]

let list=document.getElementById("orderList")

let item=document.createElement("li")

item.innerHTML=`
<div class="order-card">

<span>PC ${pc}</span>
<span>${name}</span>
<span>x${qty}</span>
<span>Rp ${total}</span>

<button onclick="removeOrder(this,${pc},${total})">❌</button>

</div>
`

list.appendChild(item)

document.getElementById("foodTotal").innerText="Rp "+totalFoodSold

addLog("Order PC "+pc+" "+name+" Rp "+total)

showNotification("Pesanan "+name+" dari PC "+pc)

}

function addLog(text){

let log=document.getElementById("log")

let item=document.createElement("li")

let time=new Date().toLocaleTimeString()

item.innerHTML=`<span>${time}</span> - ${text}`

log.prepend(item)

}

function showNotification(text){

let notif=document.getElementById("notification")

notif.innerText=text
notif.style.display="block"

setTimeout(()=>{

notif.style.display="none"

},3000)

}

function searchPC(){

let input=document.getElementById("searchPC").value.toLowerCase()

let cards=document.querySelectorAll(".pc-card")

cards.forEach(card=>{

let text=card.innerText.toLowerCase()

card.style.display=text.includes(input) ? "block" : "none"

})

}

function searchPC(){

let input=document.getElementById("searchPC").value.toLowerCase()

let cards=document.querySelectorAll(".pc-card")

cards.forEach(card=>{

let text=card.innerText.toLowerCase()

card.style.display=text.includes(input) ? "block" : "none"

})

}
function logout(){

localStorage.removeItem("login")
location.reload()

}

// =====================
// CHART PENDAPATAN
// =====================

let ctx = document.getElementById("incomeChart")

let chart = new Chart(ctx,{
type:"line",

data:{
labels:["Start"],
datasets:[{
label:"Pendapatan Warnet",
data:[0],
borderColor:"#22c55e",
backgroundColor:"#22c55e33",
fill:true
}]
},

options:{
responsive:true
}
})

function updateChart(value){

chart.data.labels.push(new Date().toLocaleTimeString())

chart.data.datasets[0].data.push(value)

chart.update()

}
function resetAll(){

for(let i=1;i<=10;i++){

resetPC(i)

}

showNotification("Semua PC berhasil di reset")

}

function exportExcel(){

let data=[["PC","Waktu","Biaya","Makanan"]]

for(let i=1;i<=10;i++){

let time=document.getElementById("time"+i).innerText
let cost=document.getElementById("cost"+i).innerText
let food=document.getElementById("food"+i).innerText

data.push([i,time,cost,food])

}

let wb=XLSX.utils.book_new()

let ws=XLSX.utils.aoa_to_sheet(data)

XLSX.utils.book_append_sheet(wb,ws,"Laporan")

XLSX.writeFile(wb,"laporan_warnet.xlsx")

}

function initChart(){

let ctx=document.getElementById("incomeChart").getContext("2d")

chart=new Chart(ctx,{
type:"line",
data:{
labels:chartLabels,
datasets:[{
label:"Pendapatan",
data:chartData,
borderColor:"#22c55e",
backgroundColor:"rgba(34,197,94,0.2)",
tension:0.4
}]
},
options:{
plugins:{
legend:{
labels:{color:"white"}
}
},
scales:{
x:{
ticks:{color:"white"}
},
y:{
ticks:{color:"white"}
}
}
}
})

}

initChart()

function updateChart(amount){

let time=new Date().toLocaleTimeString()

chartLabels.push(time)
chartData.push(amount)

if(chartLabels.length>10){
chartLabels.shift()
chartData.shift()
}

chart.update()

}

function updateStats(){

document.getElementById("incomeStat").innerText="Rp "+income
document.getElementById("foodStat").innerText="Rp "+totalFoodSold
document.getElementById("pcStat").innerText=activePC

}