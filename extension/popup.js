const searchInput = document.getElementById("searchInput");
const saveBtn = document.getElementById("saveBtn");
const promptInput = document.getElementById("promptInput");
const promptList = document.getElementById("promptList");

saveBtn.addEventListener("click", () => {

let prompt = promptInput.value;

chrome.storage.local.get(["prompts"], (result)=>{

let prompts = result.prompts || [];

prompts.push(prompt);

chrome.storage.local.set({prompts:prompts}, () => {
promptInput.value="";
loadPrompts();
});

});

});

function loadPrompts(){

chrome.storage.local.get(["prompts"], (result)=>{

promptList.innerHTML="";

let searchValue = searchInput.value.toLowerCase();

(result.prompts || []).forEach((p,index)=>{

if(!p.toLowerCase().includes(searchValue)) return;

let li=document.createElement("li");

li.innerHTML=`
<span class="promptText">${p}</span>
<button class="copy">Copy</button>
<button class="delete">Delete</button>
`;

li.querySelector(".promptText").onclick = () => {

chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {

chrome.scripting.executeScript({
target: { tabId: tabs[0].id },
func: (prompt) => {

let inputBox = document.querySelector('div[contenteditable="true"]');

if(inputBox){
inputBox.focus();
inputBox.innerText = prompt;
inputBox.dispatchEvent(new Event("input",{bubbles:true}));

setTimeout(()=>{
let sendBtn=document.querySelector('button[data-testid="send-button"]');
if(sendBtn) sendBtn.click();
},500);

}

},
args: [p]

});

});

};

li.querySelector(".copy").onclick=()=>{
navigator.clipboard.writeText(p);
};

li.querySelector(".delete").onclick=()=>{

let prompts=result.prompts;

prompts.splice(index,1);

chrome.storage.local.set({prompts:prompts},loadPrompts);

};

promptList.appendChild(li);

});

});

}

loadPrompts();

searchInput.addEventListener("input", loadPrompts);