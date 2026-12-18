import "dotenv/config";
import { GovernmentLevel, PrismaClient, SchemeStatus, VerificationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
const db=new PrismaClient();
const categories=["Agriculture and Farmers","Education and Scholarships","Employment and Skill Development","Women Empowerment","Child Welfare","Healthcare","Housing","Financial Assistance","Entrepreneurship and Self Employment","Social Security","Disability Support","Rural Development"];
try {
  const adminEmail=process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword=process.env.ADMIN_PASSWORD;
  if(adminEmail&&adminPassword){
    const passwordHash=await bcrypt.hash(adminPassword,12);
    await db.user.upsert({where:{email:adminEmail},create:{email:adminEmail,passwordHash,role:"ADMIN"},update:{passwordHash,role:"ADMIN",isActive:true}});
    console.log("Bootstrapped the configured administrator account.");
  }
  const staffEmail=process.env.STAFF_EMAIL?.trim().toLowerCase();
  const staffPassword=process.env.STAFF_PASSWORD;
  if(staffEmail&&staffPassword&&!staffPassword.startsWith("replace-with-")){
    const passwordHash=await bcrypt.hash(staffPassword,12);
    await db.user.upsert({where:{email:staffEmail},create:{email:staffEmail,passwordHash,role:"OFFICER"},update:{passwordHash,role:"OFFICER",isActive:true}});
    console.log("Bootstrapped the configured staff account.");
  }
  for(const name of categories) await db.category.upsert({where:{name},create:{name},update:{}});

  const sourceRecords=[
    {
      code:"PM-KISAN",
      name:"Pradhan Mantri Kisan Samman Nidhi",
      level:GovernmentLevel.CENTRAL,
      categoryName:"Agriculture and Farmers",
      departmentName:"Department of Agriculture and Farmers Welfare",
      summary:"Income support of ₹6,000 per year for eligible landholding farmer families, paid in three instalments subject to scheme exclusions.",
      description:"PM-KISAN provides eligible landholding farmer families with ₹6,000 per year in three equal instalments through direct benefit transfer. Scheme exclusions and current verification requirements apply; check the official portal and operational guidelines for the latest rules.",
      benefits:["₹6,000 per year in three equal instalments, subject to eligibility and exclusions."],
      targetBeneficiaries:["Eligible landholding farmer families, subject to scheme exclusions."],
      officialSourceUrl:"https://pmkisan.gov.in/",
      applicationUrl:"https://pmkisan.gov.in/",
      status:SchemeStatus.PUBLISHED,
      verification:VerificationStatus.VERIFIED,
    },
    {
      code:"AB-PMJAY",
      name:"Ayushman Bharat Pradhan Mantri Jan Arogya Yojana",
      level:GovernmentLevel.CENTRAL,
      categoryName:"Healthcare",
      departmentName:"National Health Authority",
      summary:"Cashless secondary and tertiary hospitalization cover of up to ₹5 lakh per eligible family per year at empanelled hospitals.",
      description:"AB PM-JAY provides cashless access to covered secondary and tertiary hospitalization at public and private empanelled hospitals. Entitlement is determined through the official beneficiary identification process; confirm eligibility and package details with the official portal or helpline.",
      benefits:["Up to ₹5 lakh per eligible family per year for covered hospitalization.","Cashless treatment at empanelled public and private hospitals."],
      targetBeneficiaries:["Families identified as entitled under the official beneficiary identification process."],
      officialSourceUrl:"https://hospitals.pmjay.gov.in/LandingPage.htm",
      applicationUrl:"https://beneficiary.nha.gov.in/",
      status:SchemeStatus.PUBLISHED,
      verification:VerificationStatus.VERIFIED,
    },
    {
      code:"PMAY-U-2.0",
      name:"Pradhan Mantri Awas Yojana - Urban 2.0",
      level:GovernmentLevel.CENTRAL,
      categoryName:"Housing",
      departmentName:"Ministry of Housing and Urban Affairs",
      summary:"Housing assistance for eligible urban families through the scheme's approved assistance verticals.",
      description:"PMAY-U 2.0 aims to support eligible urban families to construct, purchase or rent a pucca house through applicable scheme verticals. Eligibility, income limits, exclusions and assistance differ by vertical; review the operational guidelines and consult the responsible urban local body before applying.",
      benefits:["Housing assistance through applicable PMAY-U 2.0 verticals, subject to official guidelines."],
      targetBeneficiaries:["Eligible urban families under the applicable PMAY-U 2.0 vertical."],
      officialSourceUrl:"https://pmay-urban.gov.in/",
      applicationUrl:"https://pmay-urban.gov.in/",
      status:SchemeStatus.PUBLISHED,
      verification:VerificationStatus.VERIFIED,
    },
    {
      code:"KA-GRUHA-JYOTHI",
      name:"Gruha Jyothi",
      level:GovernmentLevel.STATE,
      categoryName:"Financial Assistance",
      departmentName:"Energy Department, Government of Karnataka",
      summary:"Karnataka domestic electricity benefit with eligible monthly units determined by consumer category and usage history.",
      description:"Karnataka's Gruha Jyothi scheme provides eligible domestic electricity consumers a monthly unit entitlement under rules published by the Energy Department. The applicable allowance varies by installation category and consumption history, and registration through Seva Sindhu is required. Check the current official rules before applying.",
      benefits:["Monthly electricity benefit according to the official consumer-category and usage rules."],
      targetBeneficiaries:["Eligible domestic electricity consumers in Karnataka who register their installation."],
      officialSourceUrl:"https://energy.karnataka.gov.in/141/gruha-jyothi-/en",
      applicationUrl:"https://sevasindhugs.karnataka.gov.in/",
      status:SchemeStatus.PENDING_VERIFICATION,
      verification:VerificationStatus.NEEDS_REVIEW,
    },
  ];

  for(const record of sourceRecords){
    const category=await db.category.findUniqueOrThrow({where:{name:record.categoryName}});
    let department=await db.department.findFirst({where:{name:record.departmentName,level:record.level}});
    if(!department) department=await db.department.create({data:{name:record.departmentName,level:record.level}});
    const {categoryName:_categoryName,departmentName:_departmentName,...schemeData}=record;
    await db.governmentScheme.upsert({
      where:{code:record.code},
      create:{...schemeData,categoryId:category.id,departmentId:department.id,createdById:null,lastVerifiedAt:record.verification===VerificationStatus.VERIFIED?new Date():null},
      update:{},
    });
  }
  const noticeTitle="JanaSahay catalogue: official source links";
  const notice=await db.announcement.findFirst({where:{title:noticeTitle}});
  if(!notice) await db.announcement.create({data:{
    title:noticeTitle,
    body:"JanaSahay now lists source-linked information for PM-KISAN, AB PM-JAY and PMAY-U 2.0. Gruha Jyothi is awaiting administrator review. This is a JanaSahay project notice, not a government announcement; confirm all requirements with the linked official department.",
    publishedAt:new Date(),
  }});
  console.log(`Seeded ${categories.length} categories, ${sourceRecords.length} official-source scheme records (3 published, 1 awaiting administrator review), and one project notice.`);
} finally {
  await db.$disconnect();
}


