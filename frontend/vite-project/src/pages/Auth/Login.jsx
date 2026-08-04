import { Link } from "react-router-dom";

function Login() {
  return (
    <div className="container-fluid vh-100">
      <div className="row h-100">

        <div className="col-md-6 d-flex justify-content-center align-items-center">
          <div className="card shadow p-4" style={{ width: "400px" }}>
            <h2 className="text-center mb-4">Login</h2>

            <form>
              <div className="mb-3">
                <label>Email</label>
                <input
                  type="email"
                  className="form-control"
                  placeholder="Enter Email"
                />
              </div>

              <div className="mb-3">
                <label>Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter Password"
                />
              </div>

              <button className="btn btn-primary w-100">
                Login
              </button>
            </form>

            <p className="mt-3 text-center">
              Don't have an account?
              <Link to="/register"> Register</Link>
            </p>
          </div>
        </div>

        <div className="col-md-6 bg-primary text-white d-flex justify-content-center align-items-center">
          <div>
            <h1>AI Learning Platform</h1>
            <p>
              Smart Online Learning with AI-Powered
              Attention Detection and Quiz Generation.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Login;