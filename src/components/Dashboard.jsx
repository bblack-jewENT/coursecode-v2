import { useState, useEffect } from "react";
import { getPersistedItem } from "../services/persist";
import { loadCloudProgress, createCertificate } from "../services/userData";

const Dashboard = () => {
  const [progress, setProgress] = useState({});
  const [subscription, setSubscription] = useState("free");
  useEffect(() => {
    getPersistedItem("subscription", "free").then(setSubscription);
  }, []);

  useEffect(() => {
    const savedProgress = JSON.parse(
      localStorage.getItem("codelearn-progress") || "{}",
    );
    setProgress(savedProgress);
    loadCloudProgress().then((cloud) => setProgress({ ...savedProgress, ...cloud }));
  }, []);

  const courses = [
    { id: 1, title: "HTML Basics", lessons: 3 },
    { id: 2, title: "CSS Styling", lessons: 3 },
    { id: 3, title: "JavaScript Fundamentals", lessons: 3 },
    { id: 4, title: "React Components", lessons: 3 },
    { id: 5, title: "Advanced CSS & Modern Layout", lessons: 1 },
    { id: 6, title: "ES6+ & Modern JavaScript", lessons: 1 },
    { id: 7, title: "Advanced React & Performance", lessons: 1 },
    { id: 8, title: "Backend Development & APIs", lessons: 1 },
    { id: 9, title: "Database Design & Management", lessons: 1 },
    { id: 10, title: "Web Security & Best Practices", lessons: 1 },
    { id: 11, title: "Node.js & Express Fundamentals", lessons: 1 },
    { id: 12, title: "Database Integration & ORM", lessons: 1 },
    { id: 13, title: "API Design & Architecture", lessons: 1 },
    { id: 14, title: "User Experience Fundamentals", lessons: 1 },
    { id: 15, title: "Visual Design & Branding", lessons: 1 },
    { id: 16, title: "Prototyping & User Testing", lessons: 1 },
    { id: 17, title: "Python Fundamentals", lessons: 8 },
  ];

  const getCourseProgress = (courseId) => {
    const courseLessons = courses.find((c) => c.id === courseId)?.lessons || 0;
    const completedQuizzes = Object.keys(progress).filter((key) =>
      key.startsWith(`quiz-${courseId}-`),
    ).length;
    return Math.min(Math.round((completedQuizzes / courseLessons) * 100), 100); // Cap at 100%
  };

  const isCourseCompleted = (courseId) => {
    return getCourseProgress(courseId) === 100;
  };

  const generateCertificate = async (courseTitle) => {
    try {
      const cert = await createCertificate(courseTitle);
      localStorage.setItem(`certificate-${courseTitle}`, JSON.stringify(cert));
      setProgress((p) => ({ ...p }));
      alert(`Certificate ${cert.id} created. Anyone can verify it at ${window.location.origin}/verify/${cert.id}`);
    } catch (e) {
      console.error(e);
      alert("Could not create the certificate. Please try again.");
    }
  };

  const totalProgress =
    courses.reduce((acc, course) => acc + getCourseProgress(course.id), 0) /
    courses.length;

  return (
    <div className="container">
      <h1
        style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "2rem" }}
      >
        Your Learning Dashboard
      </h1>

      {/* Overall Progress */}
      <div className="card" style={{ marginBottom: "2rem" }}>
        <h2
          style={{
            fontSize: "1.3rem",
            fontWeight: "bold",
            marginBottom: "1rem",
          }}
        >
          Overall Progress
        </h2>
        <div
          style={{
            width: "100%",
            background: "#eee",
            borderRadius: "8px",
            height: "16px",
          }}
        >
          <div
            style={{
              background: "#2563eb",
              height: "16px",
              borderRadius: "8px",
              width: `${totalProgress}%`,
            }}
          ></div>
        </div>
        <p style={{ marginTop: "0.5rem", color: "#666" }}>
          {Math.round(totalProgress)}% Complete
        </p>
      </div>

      {/* Course Progress */}
      <div className="dashboard-card-grid">
        {courses.map((course) => {
          const courseProgress = getCourseProgress(course.id);
          return (
            <div key={course.id} className="card">
              <h3
                style={{
                  fontSize: "1.1rem",
                  fontWeight: "bold",
                  marginBottom: "1rem",
                }}
              >
                {course.title}
              </h3>
              <div
                style={{
                  width: "100%",
                  background: "#eee",
                  borderRadius: "8px",
                  height: "12px",
                  marginBottom: "0.5rem",
                }}
              >
                <div
                  style={{
                    background: "#22c55e",
                    height: "12px",
                    borderRadius: "8px",
                    width: `${courseProgress}%`,
                  }}
                ></div>
              </div>
              <p style={{ fontSize: "0.95rem", color: "#666" }}>
                {courseProgress}% Complete
              </p>

              {/* Quiz Scores */}
              <div style={{ marginTop: "1rem" }}>
                <h4 style={{ fontWeight: "bold", marginBottom: "0.5rem" }}>
                  Quiz Scores:
                </h4>
                {Object.entries(progress)
                  .filter(([key]) => key.startsWith(`quiz-${course.id}-`))
                  .map(([key, value]) => (
                    <div
                      key={key}
                      style={{ fontSize: "0.95rem", color: "#666" }}
                    >
                      Lesson {key.split("-")[2]}: {value.score}/{value.total}
                    </div>
                  ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Certificates Section */}
      {subscription === "premium" && (
        <div className="card" style={{ marginTop: "2rem" }}>
          <h2
            style={{
              fontSize: "1.3rem",
              fontWeight: "bold",
              marginBottom: "1rem",
            }}
          >
            Certificates
          </h2>
          <div className="dashboard-card-grid">
            {courses.map((course) => {
              const completed = isCourseCompleted(course.id);
              const certificateKey = `certificate-${course.title}`;
              const hasCertificate = localStorage.getItem(certificateKey);

              return (
                <div
                  key={course.id}
                  style={{
                    border: "1px solid #ccc",
                    borderRadius: "8px",
                    padding: "1rem",
                    minWidth: "180px",
                    textAlign: "center",
                  }}
                >
                  <h3 style={{ fontSize: "1rem", marginBottom: "0.5rem" }}>
                    {course.title}
                  </h3>
                  {completed ? (
                    hasCertificate ? (
                      <div>
                        <p style={{ color: "#22c55e", fontWeight: "bold" }}>
                          Certificate Earned!
                        </p>
                        <button
                          className="btn"
                          onClick={() => {
                            const cert = JSON.parse(hasCertificate);
                            alert(
                              `Certificate for ${cert.course}\nCompleted on: ${cert.date}`,
                            );
                          }}
                        >
                          View Certificate
                        </button>
                      </div>
                    ) : (
                      <button
                        className="btn"
                        onClick={() => generateCertificate(course.title)}
                      >
                        Generate Certificate
                      </button>
                    )
                  ) : (
                    <p style={{ color: "#666" }}>
                      Complete the course to earn a certificate
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
