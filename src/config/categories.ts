export const categoryGroups = [
  {
    title: "Programming",
    items: [
      { name: "C/C++", slug: "cpp", displayName: "C/C++" },
      { name: "STL", slug: "stl", displayName: "STL & Data Structure" },
      { name: "System Design", slug: "system", displayName: "System Design" },
      { name: "Algorithm", slug: "algorithm", displayName: "Coding Test & Algorithm" },
    ],
  },
  {
    title: "Security",
    items: [
      { name: "Cryptography", slug: "crypto", displayName: "Cryptography" },
      { name: "OP-TEE", slug: "optee", displayName: "OP-TEE" },
    ],
  },
  {
    title: "Tools & Env",
    items: [
      { name: "Git", slug: "git", displayName: "Git" },
      { name: "Docker", slug: "docker", displayName: "Docker" },
      { name: "Build", slug: "build", displayName: "Build" },
      { name: "ETC", slug: "etc", displayName: "ETC" },
    ],
  },
];

export const categories = categoryGroups.flatMap(({ items }) => items);
