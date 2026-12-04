import "./Sidebar.css";
import {useContext, useEffect} from "react";
import {MyContext} from "./MyContext.jsx";
import { v1 as uuidv1 } from "uuid";


function Sidebar() {

    const {allThreads, setAllThreads, currThreadId,setNewChat, setPrompt, setReply, setCurrThreadId, setPrevChats, token, user, logout} = useContext(MyContext);

    const getAllThread = async () => {
        try {
            const response = await fetch("http://localhost:8080/api/thread", {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (response.status === 401) {
                logout();
                return;
            }
            const res = await response.json();
            const filterData = res.map(thread => ({threadId: thread.threadId, title: thread.title}));
            console.log(filterData);
            setAllThreads(filterData);
        } catch(err) {
            console.log(err);
        }
    }

    useEffect(() => {
        getAllThread();
    }, [currThreadId])

    const createNewChat = () => {
        setNewChat(true);
        setReply(null);
        setPrompt("");
        setCurrThreadId(uuidv1());
        setPrevChats([]);
    }

    const changeThread =  async(newThreadId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/thread/${newThreadId}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            const res = await response.json();
            setPrevChats(res);
            setCurrThreadId(newThreadId);
            setNewChat(false);
            setReply(null);
        } catch(err) {
            console.log(err);
        }
    }

    const deleteThread = async(threadId) => {
        try {
            const response = await fetch(`http://localhost:8080/api/thread/${threadId}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            const res = await response.json();
            console.log(res);
            setAllThreads((prev) => prev.filter(thread => thread.threadId !== threadId));
            if(threadId === currThreadId) {
                createNewChat();
            }
        } catch(err) {
            console.log(err);  
        }
    }

    return (
        <section className="sidebar">
            <button onClick={createNewChat}>
                {/* <img src="src/assets/blackLogo.png" alt="gpt logo" className="logo"></img> */}
                <img src="./src/assets/think.svg" alt="think-ai logo" className="logo"/>
                <p className="sidebar-title">ThinkAI</p>
                <i className="fa-solid fa-pen-to-square"></i>
            </button>

            <ul className="history">
            {
                allThreads?.map((thread, index)=> {
                    return (
                        <li key={index}
                        onClick={(e)=> changeThread(thread.threadId)}
                        className={thread.threadId == currThreadId ? "highlighted" : ""}
                        ><span className="thread-title">{thread.title}</span>
                        <i className="fa-solid fa-trash"
                        onClick={(e) => {
                            e.stopPropagation(); //stop even bubbling
                            deleteThread(thread.threadId);
                        }}
                        ></i>
                        </li>
                    );
                })  
            }
            </ul>

            <div className="sign">
                {user && <p className="user-email">{user.name || user.email}</p>}
                <button type="button" className="logout-btn" onClick={logout}>
                    <i className="fa-solid fa-right-from-bracket"></i> Log out
                </button>
                <p>@2026 ThinkAI</p>
            </div>
        </section>
    );
}

export default Sidebar;