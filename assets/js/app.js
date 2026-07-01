const cl=console.log
const postsForm=document.getElementById('postsForm');
const titleControl=document.getElementById('title');
const bodyControl=document.getElementById('body');
const userIdControl=document.getElementById('userId');
const AddBtn=document.getElementById('AddBtn');
const spinner=document.getElementById('spinner');
const updatePostBtn = document.getElementById('updatePostBtn');

const BASE_URL='https://todo-3f66f-default-rtdb.asia-southeast1.firebasedatabase.app'
const POST_URL=`${BASE_URL}/posts.json`

function snackbar (msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

let postArr=[]


function tooltips(){
        $('[data-toggle="tooltip"]').tooltip()
}


function getConfirmation(msg){
  return   Swal.fire({
        title: msg,
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    })
}

function makeApiCall(method,api_url,body=null){
    spinner.classList.remove('d-none')
   return new Promise((resolve,reject)=>{
     let xhr =new XMLHttpRequest()
    xhr.open(method,api_url)
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(body?JSON.stringify(body):null)
    xhr.onload=function(){
        if(xhr.status >=200 && xhr.status<=299){
            let res=JSON.parse(xhr.response)

            resolve(res)
        }else{
            reject(xhr)
        }
    }
    xhr.onerror=function(){
        reject(xhr)
    }
   })
}

async function fetchPosts(){
    try{
        let data=await makeApiCall('GET',POST_URL)
         postArr = [];
            for (const key in data) {
                postArr.unshift({
                    id: key,
                    ...data[key]
                })
            }
        createCards(postArr)
        tooltips()
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}
fetchPosts()

function createCards(arr){
    let res=''
    arr.forEach(p => {
        res+=`<div class="col-md-3 mb-3" id="${p.id}">
                <div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${p.title}">
                        <h3>${p.title}</h3>
                    </div>
                        <div class="card-body">
                           <p>${p.body}</p>
                        </div>
                   
                    <div class="card-footer d-flex justify-content-between">
                        <i onclick="onEdit(this)" class="fa-solid fa-pen-to-square fa-2x text-primary"
                        data-toggle="tooltip" data-placement="top" title="Edit Button"></i>
                        <i onclick="onDelete(this)" class="fa-solid fa-trash-can fa-2x text-danger"
                        data-toggle="tooltip" data-placement="top" title="Remove Button"></i>
                    </div>
                </div>
            </div>`
    });
    document.getElementById('postContainer').innerHTML=res
}

function createNewCard(res){

    let card=document.createElement('div')
    card.id=res.id
    card.className=`col-md-3 mb-3`
    card.innerHTML=`<div class="card h-100">
                    <div class="card-header" data-toggle="tooltip" data-placement="top" title="${res.title}">
                        <h3>${res.title}</h3>
                    </div>
                        <div class="card-body">
                           <p>${res.body}</p>
                        </div>
                   
                    <div class="card-footer d-flex justify-content-between">
                        <i onclick="onEdit(this)" class="fa-solid fa-pen-to-square fa-2x text-primary"
                        data-toggle="tooltip" data-placement="top" title="Edit Button"></i>
                        <i onclick="onDelete(this)" class="fa-solid fa-trash-can fa-2x text-danger"
                        data-toggle="tooltip" data-placement="top" title="Remove Button"></i>
                    </div>
                </div>`

        document.getElementById('postContainer').prepend(card)
        postsForm.reset ()
        snackbar(`The New Post with Id ${res.id} Created successfully`,'success')

}
async function onSubmitPost(ele){
    ele.preventDefault()
    let new_post={
        title:titleControl.value ,
        body:bodyControl.value,
        userId:userIdControl.value
    }

    try{
        let data=await makeApiCall('POST',POST_URL,new_post)
        new_post.id=data.name
        createNewCard(new_post)
        tooltips()
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

async function onDelete(ele){

    try{
        let Remove_id=ele.closest('.col-md-3').id
        let res=await getConfirmation(`Are you sure you want to remove the post with id ${Remove_id}?`)
        if(res.isConfirmed){
            let Remove_url=`${BASE_URL}/posts/${Remove_id}.json`
            let data=await makeApiCall('DELETE',Remove_url)
            document.getElementById(Remove_id).remove()
            postArr = postArr.filter(post => post.id !== Remove_id);
            snackbar(`The post with id ${Remove_id} remove successfully`,'success')
        }

    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

async function onEdit(ele){

    let Edit_id=ele.closest('.col-md-3').id
    localStorage.setItem('Edit_id',Edit_id)
    let edit_url=`${BASE_URL}/posts/${Edit_id}.json`

    try{
        let res=await makeApiCall('GET',edit_url)
        titleControl.value=res.title;
        bodyControl.value=res.body;
        userIdControl.value=res.userId;

        postsForm.scrollIntoView({
            behavior:'smooth',
            block:'center'
        })

        AddBtn.classList.add('d-none')
        updatePostBtn.classList.remove('d-none')

    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}

async function onUpdate() {
    let update_id=localStorage.getItem('Edit_id')
    let update_url=`${BASE_URL}/posts/${update_id}.json`
    let update_obj={
        title:titleControl.value ,
        body:bodyControl.value,
        userId:userIdControl.value,
        id:update_id
    }

    try{
        let res=await makeApiCall('PATCH',update_url,update_obj)
        let col=document.getElementById(update_id)
        col.querySelector('.card-header h3').innerHTML=res.title;
        let header = col.querySelector('.card-header');
        $(header).tooltip('dispose');
        $(header).attr('title', res.title);
        tooltips()
        col.querySelector('.card-body p').innerHTML=res.body;
       
        col.scrollIntoView({
                behavior:'smooth',
                block:'center'
            })

            col.classList.add('heighlight-card')

            setTimeout(() => {
                col.classList.remove('heighlight-card')
            }, 3000);
            localStorage.removeItem('Edit_id');
            postsForm.reset()
             AddBtn.classList.remove('d-none')
            updatePostBtn.classList.add('d-none')

            snackbar(`${update_id} Post updated successfully !!!`, 'success')
    }
    catch(err){
        snackbar(err,'error')
    }
    finally{
        spinner.classList.add('d-none')
    }
}
postsForm.addEventListener('submit',onSubmitPost)
updatePostBtn.addEventListener('click',onUpdate)