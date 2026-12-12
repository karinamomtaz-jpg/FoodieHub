import React from 'react';

const About = () => {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-4xl font-bold mb-6">About FoodieHub</h2>
        <p className="text-xl text-gray-700 mb-8">
          Where Flavors Dance & Memories Bloom
        </p>
        <div className="bg-white rounded-lg shadow-md p-8">
          <p className="text-gray-600 leading-relaxed">
            In our kitchen, passion meets precision. We craft not just meals, but culinary journeys that linger on the palate and in the heart.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="p-4 bg-orange-50 rounded-lg">
              <span className="text-3xl">🌍</span>
              <p className="font-semibold mt-2">Global Cuisine</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <span className="text-3xl">👨‍🍳</span>
              <p className="font-semibold mt-2">Expert Chefs</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <span className="text-3xl">🚀</span>
              <p className="font-semibold mt-2">Fast Delivery</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <span className="text-3xl">❤️</span>
              <p className="font-semibold mt-2">Quality Food</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;