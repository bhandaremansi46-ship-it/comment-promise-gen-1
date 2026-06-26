const cl=console.log
const comform  = document.getElementById('comform')
const namecontrol = document.getElementById('name')
const emailcontrol = document.getElementById('email')
const bodycontrol = document.getElementById('body')
const comIdcontrol = document.getElementById('comId')
const addbtn = document.getElementById('addbtn')
const updatebtn = document.getElementById('updatebtn')
const commcontainer = document.getElementById('commcontainer')
const spinner = document.getElementById('spinner')

let commArr=[]

let base_url ='https://comment-promise-gen-default-rtdb.asia-southeast1.firebasedatabase.app/'

let comment_url = `${base_url}/comments.json`

function snackbar(msg,icon){
    Swal.fire({
        title:msg,
        icon:icon,
        timer: 3000

    })
}

function makeapicall(methodName,api_url,body=null){
    spinner.classList.remove('d-none')
    return new Promise((resolve, reject)=>{
        let xhr = new XMLHttpRequest()
    xhr.open(methodName,api_url)
    xhr.send(body ? JSON.stringify(body) : null)
    xhr.onload = function(){
        if(xhr.status >= 200 && xhr.status <= 299){
            let res = JSON.parse(xhr.response)
            resolve(res)
        }else{
            reject(xhr)
        }
    }
    xhr.onerror= function(){
        reject(xhr)
        spinner.classList.add('d-none')
    }

    })
    
    
}

function fetchcomment(){
    makeapicall('GET',comment_url)
    .then(res=>{
        for(const key in res){
            res[key].id=key
            commArr.unshift(res[key])
        }
        createcomments(commArr)
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}
fetchcomment()
function createcomments(arr){
    
    let result = ''
    arr.forEach(com=>{
        result += `
          <div class="col-md-3 md-3" id="${com.id}">
         <div class="card h-100">
        <div class="card-header">
            <h5>${com.name}</h5>
        </div>
        <div class="card-body">
            <h6>${com.email}</h6>
            <p>${com.body}</p>
        </div>
        <div class="card-footer d-flex justify-content-between align-item-center">
        <button class="btn  btn-sm btn-warning" onclick="onedit('${com.id}')">Edit </button>
        <button class="btn  btn-sm btn-danger" onclick="onremove('${com.id}')">Remove</button>
        </div>
        
    </div>
    </div>
        
        `
    })
    commcontainer.innerHTML=result
}

function onsubmit(eve){
    eve.preventDefault()
    let new_obj={
        name:namecontrol.value,
        body:bodycontrol.value,
        email:emailcontrol.value,
        comId:comIdcontrol.value

    }
    makeapicall('POST',comment_url,new_obj)
    .then(res=>{
        new_obj.id=res.name
        commArr.push(new_obj)
        cl(res)
        createsinglecomment(new_obj)
        comform.reset()
        snackbar('The new Comment Card is Added Successfully','success')
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
}

function createsinglecomment(obj){
    let col=document.createElement('div')
    col.id=obj.id
    col.className=('col-md-3 md-3')
    col.innerHTML=`
    <div class="card h-100">
        <div class="card-header">
            <h5>${obj.name}</h5>
        </div>
        <div class="card-body">
            <h6>${obj.email}</h6>
            <p>${obj.body}</p>
        </div>
        <div class="card-footer d-flex justify-content-between align-item-center">
        <button class="btn  btn-sm btn-warning" onclick="onedit('${obj.id}')">Edit </button>
        <button class="btn  btn-sm btn-danger" onclick="onremove('${obj.id}')">Remove</button>
        </div>
        
    </div>
    `
    commcontainer.prepend(col)
}

function onremove(id){
    let remove_id = id
    let remove_url= `${base_url}/comments/${remove_id}.json`
    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result)=>{
    if(result.isConfirmed){
makeapicall('DELETE', remove_url)
    .then(res=>{
          let card= document.getElementById(remove_id)
          if(card){
            card.remove()
          }
          snackbar('The comment card is deleted successfully ', 'success')
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })
    }
})
    
}

function onedit(id){
    let edit_id = id
    localStorage.setItem('edit_id', edit_id)
    let edit_url = `${base_url}/comments/${edit_id}.json`
    makeapicall('GET',edit_url)
    .then(res=>{
        namecontrol.value = res.name
        emailcontrol.value = res.email
        bodycontrol.value = res.body
        comIdcontrol.value = res.comId

        addbtn.classList.add('d-none')
        updatebtn.classList.remove('d-none')
    })
    .catch(err=>{
        snackbar(err)
    })
    .finally(()=>{
        spinner.classList.add('d-none')
    })

}

function onupdate(){
    let update_id = localStorage.getItem('edit_id')
    let update_url= `${base_url}/comments/${update_id}.json`
    let update_obj={
        name:namecontrol.value,
        email:emailcontrol.value,
        body:bodycontrol.value,
        comId:comIdcontrol.value,
        id:update_id
    }
    makeapicall('PATCH',update_url,update_obj)
    .then(res=>{
        let card= document.getElementById(update_obj.id)
        card.querySelector('.card-header h5').innerHTML = update_obj.name
        card.querySelector('.card-body h6').innerHTML = update_obj.email
        card.querySelector('.card-body p').innerHTML = update_obj.body
        comform.reset()
        snackbar('The Comment card is updated successfully','success')

        addbtn.classList.remove('d-none')
        updatebtn.classList.add('d-none')
    })
    .catch(err=>{
        snackbar(err)
})
.finally(()=>{
    spinner.classList.add('d-none')
})
    
}

comform.addEventListener('submit',onsubmit)
updatebtn.addEventListener('click',onupdate)