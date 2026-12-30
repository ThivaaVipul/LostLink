import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const NotFoundPage = ({
  title = "Page not found",
  text = "There's nothing at this address. Check the link, or start again from the home page.",
}) => {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4">
        <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md text-center">
          <h1 className="text-2xl font-bold text-blue-600 mb-4">{title}</h1>
          <p className="text-gray-700 mb-6">{text}</p>
          <div className="flex justify-center gap-4">
            <Link
              to="/"
              className="w-32 px-4 py-3 border-2 border-blue-600 text-blue-600 font-semibold rounded-lg hover:bg-blue-600 hover:text-white transition duration-300"
            >
              Home
            </Link>
            <Link
              to="/find"
              className="w-32 px-4 py-3 bg-blue-600 border-2 border-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition duration-300"
            >
              Find
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default NotFoundPage;
