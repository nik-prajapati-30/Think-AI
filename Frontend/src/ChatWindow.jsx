import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { useContext, useState, useEffect} from "react";
import {MyContext} from "./MyContext.jsx";
import {ScaleLoader} from "react-spinners";

function ChatWindow() {
    const {prompt, setPrompt,reply, setReply, currThreadId, prevChats, setPrevChats,setNewChat, newChat} = useContext(MyContext);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false); //set as default false

    const getReply = async () => {
        setIsLoading(true);
        setNewChat(false);
        console.log("message ", prompt, " threadId ", currThreadId);
        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: prompt,
                threadId: currThreadId,
            })
        };

        try {
            const response = await fetch("http://localhost:8080/api/chat", options);
            const res = await response.json();
            console.log(res);
            setReply(res.reply);
        } catch(err) {
            console.log(err);
        } 
        setIsLoading(false);
    }

//Append new Chat to prevchats
    useEffect(() => {  
        if(prompt && reply){
            setPrevChats(prevChats=>
                ([...prevChats, 
                {
                    role: 'user',
                    content: prompt
                }, 
                {
                    role: 'assistant',
                    content: reply
                }
                ]))
        }        
        setPrompt("");
    }, [reply])

    const handleProfileClick = () => {
        setIsOpen(!isOpen); //true -> false , false -> true
    }

    return (
        <div className="chatWindow">
            <div className="navbar">
                 <div className="userIconDiv" onClick={handleProfileClick}>
                    <span className="userIcon"><i className="fa-solid fa-user"></i></span>
                </div>
            </div>            
           {
                isOpen && 
                <div className="dropDown">
                    <div className="dropDownItem"><i className="fa-solid fa-gear"></i> Settings</div>
                    <div className="dropDownItem"><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</div>
                    <div className="dropDownItem"><i className="fa-solid fa-arrow-right-from-bracket"></i> Log out</div>
                </div>
            } 
            <div className="chatArea">
                <Chat></Chat>
                <ScaleLoader color="#fff" loading={isLoading}/>
            </div>
            <div className={`chatInput ${prevChats.length == 0 ? 'newChat' : 'oldChat'}`}>
                <div className="inputBox">
                    <input placeholder="Ask anything" 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter'? getReply() : ''}
                        className="input"
                    >
                    </input>
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>
                        {!newChat ?<p className="info">
                            ThinkAI can make mistakes. Check important info. See Cookie Preferences.
                        </p>  : (<p></p>)}
                        
            </div>
        </div>
    )
}

export default ChatWindow;