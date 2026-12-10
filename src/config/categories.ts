import { title } from "process";

export const categoryGroups = [
  {
    title: "Programming",
    items: [
      { name: "C/C++", slug: "cpp", displayName: "C/C++ Language" },
    ],
  },
  {
    title: "System",
    items: [
      { name: "Software", slug: "software", displayName: "System Programming & Software Design" },
      { name: "Platform", slug: "platform", displayName: "Operating Systems & Embedded Platforms" },
    ],
  },
  {
    title: "Security",
    items: [
      { name: "Cryptography", slug: "crypto", displayName: "Cryptography" },
      { name: "OP-TEE", slug: "optee", displayName: "Open Portable Trusted Execution Environment" },
      { name: "System Security", slug: "sec", displayName: "System Security & Hardening" },
    ],
  },
  {
    title: "Development",
    items: [
      { name: "Tools & Environment", slug: "etc", displayName: "Development Tools & Environments" },
    ],
  },
];

export const categories = categoryGroups.flatMap(({ items }) => items);
