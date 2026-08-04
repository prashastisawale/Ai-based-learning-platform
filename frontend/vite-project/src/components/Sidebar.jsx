import { Link } from "react-router-dom";

function Sidebar() {
  return (
    <div
      className="bg-dark text-white p-3"
      style={{
        width: "250px",
        height: "100vh"
      }}
    >
      <h4>Dashboard</h4>

      <ul className="list-unstyled mt-4">

        <li>
          <Link
            to="/student/dashboard"
            className="text-white text-decoration-none"
          >
            Dashboard
          </Link>
        </li>

        <li className="mt-3">
          <Link
            to="/student/courses"
            className="text-white text-decoration-none"
          >
            Courses
          </Link>
        </li>

        <li className="mt-3">
          <Link
            to="/student/quiz"
            className="text-white text-decoration-none"
          >
            Quiz
          </Link>
        </li>

      </ul>
    </div>
  );
}

export default Sidebar;