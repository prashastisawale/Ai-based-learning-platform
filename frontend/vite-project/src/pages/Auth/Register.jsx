import { Link } from "react-router-dom";

function Register() {
  return (
    <div className="container mt-5">
      <div
        className="card shadow mx-auto p-4"
        style={{ maxWidth: "500px" }}
      >
        <h2 className="text-center mb-4">
          Create Account
        </h2>

        <form>

          <div className="mb-3">
            <label>Name</label>
            <input
              type="text"
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <label>Email</label>
            <input
              type="email"
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <label>Role</label>

            <select className="form-select">
              <option>Student</option>
              <option>Teacher</option>
            </select>
          </div>

          <button className="btn btn-success w-100">
            Register
          </button>

        </form>

        <p className="text-center mt-3">
          Already have account?
          <Link to="/"> Login</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;