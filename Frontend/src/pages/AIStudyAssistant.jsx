import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../firebase/firebase";
import {
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import {
  ArrowLeft,
  Upload,
  FileText,
  BookOpen,
  Route,
  Brain,
  File,
  Clock3,
  Hash,
  Files,
} from "lucide-react";
import "./AIStudyAssistant.css";

function AIStudyAssistant() {
  const navigate = useNavigate();
  const [pdfFile, setPdfFile] = useState(null);

  const [pages, setPages] = useState(0);
  const [words, setWords] = useState(0);
  const [characters, setCharacters] = useState(0);
  const [readingTime, setReadingTime] = useState(0);
  const [output, setOutput] = useState("");

  const [quiz, setQuiz] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [score, setScore] = useState(0);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizFinished, setQuizFinished] = useState(false);

  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [quizResult, setQuizResult] = useState("");

  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [menuOpen, setMenuOpen] = useState(null);
  const [openedDocument, setOpenedDocument] = useState(null);

  const uploadPDF = async () => {
    if (!pdfFile) {
      alert("Please select a PDF file.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", pdfFile);

      const response = await fetch("http://127.0.0.1:5000/upload-pdf", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      const user = auth.currentUser;

      if (user) {
        await addDoc(collection(db, "documents"), {
          uid: user.uid,

          fileName: pdfFile.name,

          pages: data.pages,
          words: data.words,
          characters: data.characters,
          readingTime: data.reading_time,

          summary: data.summary,
          mainConcepts: data.main_concepts,
          roadmap: data.roadmap,
          quiz: data.quiz,

          uploadedAt: serverTimestamp(),
        });
        const snapshot = await getDocs(
          query(collection(db, "documents"), where("uid", "==", user.uid)),
        );

        setDocuments(
          snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })),
        );
      }
      setOpenedDocument(null);
      setPages(data.pages);
      setWords(data.words);
      setCharacters(data.characters);
      setReadingTime(data.reading_time);

      setOutput("");

      setQuiz([]);
      setQuizStarted(false);
      setQuizFinished(false);
      setCurrentQuestion(0);
      setScore(0);
      setSelectedAnswer("");
      setQuizResult("");
    } catch (error) {
      alert("Something went wrong while uploading the PDF.");
    } finally {
      setLoading(false);
    }
  };

  const getSummary = async () => {
    setQuizStarted(false);
    setQuizFinished(false);
    if (openedDocument) {
      setOutput(openedDocument.summary);
      return;
    }
    const response = await fetch("http://127.0.0.1:5000/summary");
    const data = await response.json();
    if (data.summary) {
      setOutput(data.summary);
    } else {
      setOutput(data.error);
    }
  };
  const getMainConcepts = async () => {
    setQuizStarted(false);
    setQuizFinished(false);

    if (openedDocument) {
      setOutput(openedDocument.mainConcepts);
      return;
    }

    const response = await fetch("http://127.0.0.1:5000/main-concepts");
    const data = await response.json();

    if (data.main_concepts) {
      setOutput(data.main_concepts);
    } else {
      setOutput(data.error);
    }
  };
  const getRoadmap = async () => {
    setQuizStarted(false);
    setQuizFinished(false);
    if (openedDocument) {
      setOutput(openedDocument.roadmap);
      return;
    }
    const response = await fetch("http://127.0.0.1:5000/roadmap");
    const data = await response.json();
    if (data.roadmap) {
      setOutput(data.roadmap);
    } else {
      setOutput(data.error);
    }
  };

  const getQuiz = async () => {
    if (openedDocument) {
      setQuiz(openedDocument.quiz || []);
      setCurrentQuestion(0);
      setSelectedAnswer("");
      setShowAnswer(false);
      setScore(0);
      setQuizStarted(true);
      setQuizFinished(false);
      setQuizResult("");
      setOutput("");
      return;
    }
    const response = await fetch("http://127.0.0.1:5000/quiz");
    const data = await response.json();
    if (data.error) {
      alert(data.error);
      return;
    }
    setQuiz(data);
    setCurrentQuestion(0);
    setSelectedAnswer("");
    setShowAnswer(false);
    setScore(0);
    setQuizStarted(true);
    setQuizFinished(false);
    setQuizResult("");
    setOutput("");
  };

  const submitAnswer = () => {
    if (!selectedAnswer) {
      alert("Please select an option.");
      return;
    }

    const current = quiz[currentQuestion];
    if (selectedAnswer === current.answer) {
      setScore((prev) => prev + 1);
      setQuizResult("Correct!");
    } else {
      setQuizResult("Incorrect!");
    }
    setShowAnswer(true);
  };

  const nextQuestion = () => {
    if (currentQuestion + 1 === quiz.length) {
      setQuizFinished(true);
      return;
    }
    setCurrentQuestion((prev) => prev + 1);
    setSelectedAnswer("");
    setShowAnswer(false);
    setQuizResult("");
  };
  const deleteDocument = async (id) => {
    try {
      await deleteDoc(doc(db, "documents", id));

      setDocuments((prev) => prev.filter((item) => item.id !== id));

      alert("Document deleted.");
    } catch (error) {
      alert("Failed to delete document.");
    }
  };
  const openDocument = (doc) => {
    setOpenedDocument(doc);
    setPages(doc.pages);
    setWords(doc.words);
    setCharacters(doc.characters);
    setReadingTime(doc.readingTime||0);

    setOutput(doc.summary);

    setQuiz(doc.quiz || []);

    setQuizStarted(false);
    setQuizFinished(false);
    setCurrentQuestion(0);
    setSelectedAnswer("");
    setShowAnswer(false);
    setScore(0);
    setQuizResult("");
  };
  useEffect(() => {
    const loadDocuments = async () => {
      const user = auth.currentUser;

      if (!user) return;

      const q = query(
        collection(db, "documents"),
        where("uid", "==", user.uid),
      );

      const snapshot = await getDocs(q);

      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      console.log("Fetched Docs:", docs);

      setDocuments(docs);
    };

    loadDocuments();
  }, []);

  return (
    <div className="study-container">
      {loading && (
        <div className="loading-overlay">
          <div className="loading-card">
            <div className="loader"></div>
            <h2></h2>
            <p className="loading-text">Analyzing your document...</p>
          </div>
        </div>
      )}
      {/* Header */}

      <div className="study-header">
        <div>
          <h1>🤖 AI Study Assistant</h1>

          <p>
            Upload your study material and let AI generate summaries, concepts,
            roadmaps and quizzes.
          </p>
        </div>

        <button className="back-btn" onClick={() => navigate("/dashboard")}>
          <ArrowLeft size={18} />
          Dashboard
        </button>
      </div>

      {/* Upload Card */}

      <div className="upload-card">
        <Upload size={45} />

        <h2>Upload PDF</h2>

        <p>Select your study material to begin AI analysis.</p>

        <label className="file-upload">
          <Upload size={32} />

          <span>Click to Browse PDF</span>

          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setPdfFile(e.target.files[0])}
          />
        </label>

        {pdfFile && (
          <div className="selected-file">
            <File size={18} />

            {pdfFile.name}
          </div>
        )}

        <button className="upload-btn" onClick={uploadPDF}>
          Upload PDF
        </button>
      </div>

      {/* Statistics */}

      <div className="section-title">
        <h2>📊 Document Statistics</h2>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <Files size={32} />

          <span>Pages</span>

          <h3>{pages}</h3>
        </div>

        <div className="stat-card">
          <Hash size={32} />

          <span>Words</span>

          <h3>{words}</h3>
        </div>

        <div className="stat-card">
          <FileText size={32} />

          <span>Characters</span>

          <h3>{characters}</h3>
        </div>

        <div className="stat-card">
          <Clock3 size={32} />

          <span>Reading Time</span>

          <h3>{readingTime} min</h3>
        </div>
      </div>

      {/* AI Tools */}

      <div className="section-title">
        <h2>AI Tools</h2>
      </div>

      <div className="tools-grid">
        <div className="tool-card" onClick={getSummary}>
          <FileText size={40} />

          <h3>Summary</h3>

          <p>Quick overview of the document</p>
        </div>

        <div className="tool-card" onClick={getMainConcepts}>
          <BookOpen size={40} />

          <h3>Main Concepts</h3>

          <p>Important topics explained</p>
        </div>

        <div className="tool-card" onClick={getRoadmap}>
          <Route size={40} />

          <h3>Roadmap</h3>

          <p>Step-by-step learning path</p>
        </div>

        <div className="tool-card" onClick={getQuiz}>
          <Brain size={40} />

          <h3>Quiz</h3>

          <p>Test your understanding</p>
        </div>
      </div>

      {/* AI Response */}

      <div className="response-card">
        <h2>AI Response</h2>

        {/* Quiz */}

        {quizStarted && !quizFinished ? (
          <div>
            <h3>
              Question {currentQuestion + 1} / {quiz.length}
            </h3>

            <p>{quiz[currentQuestion]?.question}</p>

            {quiz[currentQuestion]?.options.map((option, index) => (
              <label key={index} className="option-item">
                <input
                  type="radio"
                  name="quiz"
                  value={option}
                  checked={selectedAnswer === option}
                  onChange={(e) => setSelectedAnswer(e.target.value)}
                />

                {option}
              </label>
            ))}

            {!showAnswer ? (
              <button className="submit-btn" onClick={submitAnswer}>
                Submit Answer
              </button>
            ) : (
              <div>
                <h3>{quizResult}</h3>

                <p>Correct Answer : {quiz[currentQuestion]?.answer}</p>

                <button className="submit-btn" onClick={nextQuestion}>
                  Next Question
                </button>
              </div>
            )}
          </div>
        ) : quizFinished ? (
          <div>
            <h2>🎉 Quiz Completed</h2>

            <h3>
              Score : {score} / {quiz.length}
            </h3>
          </div>
        ) : (
          <pre className="output-text">
            {output ||
              "Select one of the AI tools above after uploading a PDF."}
          </pre>
        )}
      </div>
      <div className="response-card recent-documents">
        <h2>Recent Documents</h2>

        {documents.length === 0 ? (
          <p>No uploaded documents.</p>
        ) : (
          <table className="documents-table">
            <thead>
              <tr>
                <th>Document</th>
                <th>Uploaded</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td>{doc.fileName}</td>

                  <td>{doc.uploadedAt?.toDate().toLocaleDateString()}</td>

                  <td className="action-cell">
                    <div className="menu-container">
                      <button
                        className="menu-btn"
                        onClick={() =>
                          setMenuOpen(menuOpen === doc.id ? null : doc.id)
                        }
                      >
                        <span className="menu-icon">⋮</span>
                      </button>

                      {menuOpen === doc.id && (
                        <div className="menu-popup">
                          <button
                            onClick={() => {
                              openDocument(doc);
                              setMenuOpen(null);
                            }}
                          >
                            Open
                          </button>

                          <button
                            onClick={() => {
                              deleteDocument(doc.id);
                              setMenuOpen(null);
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AIStudyAssistant;
