// lib/gripper-specs.ts

/**
 * KONSTRUKT Gripper Engineering Specifications
 * Mandatory standard for all robotic arm designs
 * 
 * This ensures consistency across all student-generated models
 */

export const GRIPPER_ENGINEERING_SPEC = {
    type: "parallel_jaw_mechanical",
    fingers: 2,
    mechanism: "gear_synchronized_linkage",
    
    // Mandatory requirements
    requirements: {
      motionType: "Two-finger parallel symmetric motion",
      driveSystem: "Twin exposed spur gears with mirrored synchronized movement",
      fingerActuation: "Articulated four-bar linkage mechanism with multiple pivot joints",
      fingerGeometry: "Inward curved gripping claws optimized for cylindrical objects",
      mountingInterface: "Circular robotic wrist flange adapter with bolt holes",
      style: "Industrial mechanical CAD-style with visible gears and pivot pins",
    },
  
    // 3D Printing constraints
    printability: {
      material: ["PLA+", "PETG", "ABS", "Nylon"],
      minWallThickness: 2.4, // mm
      loadBearingWalls: "3-5mm",
      minPinDiameter: 4, // mm
      minShaftDiameter: 5, // mm
      screwBossThickness: 3, // mm
      holeTolerance: "+0.2 to +0.4mm", // FDM compensation
      maxBridgeSpan: 20, // mm
      overhangLimit: 45, // degrees
    },
  
    // Mechanical specifications
    mechanical: {
      jawOpeningRange: "40-90mm",
      fingerLength: "40-60mm",
      gripperWidth: "80-120mm",
      gearDiameter: "15-25mm",
      payload: "lightweight_educational",
    },
  
    // Hardware compatibility
    hardwareCompatibility: {
      servos: ["MG996R", "DS3218", "high_torque_digital"],
      steppers: ["NEMA17", "NEMA23"],
      motors: ["geared_DC", "worm_gearbox"],
      controllers: ["Arduino", "ESP32", "Raspberry_Pi"],
    },
  
    // Forbidden designs (never generate these)
    forbidden: [
      "suction_grippers",
      "magnetic_grippers",
      "soft_grippers",
      "three_finger_claws",
      "humanoid_hands",
      "scissor_claws",
      "decorative_sci_fi_claws",
      "direct_single_pivot_pinchers",
    ],
  
    // Validation rules
    validation: {
      hasGearMechanism: true,
      hasFourBarLinkage: true,
      hasWristFlange: true,
      isFDMPrintable: true,
      isSegmented: true,
      isAssemblyReady: true,
    },
  };
  
  /**
   * DESIGN GENERATION CONSTRAINTS
   * Apply these rules to all generated designs
   */
  export const ENGINEERING_CONSTRAINTS = {
    jointTypes: ["revolute", "wrist_rotation", "shoulder_rotation", "elbow_hinge"],
    
    assemblyRules: {
      maxPartSize: "220 x 220 x 250mm", // Print bed size
      segmentationRequired: true,
      alignmentMethod: ["alignment_pins", "dovetail_connectors", "screw_assembly"],
    },
  
    structuralOptimization: {
      allowed: [
        "rib_reinforcement",
        "lattice_relief",
        "hollow_sections",
        "gussets",
        "shell_optimization",
      ],
      forbidden: ["solid_mass_blocks"],
    },
  
    fastenerStandard: ["M3", "M4", "M5"],
  
    collisionChecks: [
      "arm_self_collision",
      "gripper_linkage_collision",
      "gear_interference",
      "joint_motion_clearance",
      "servo_horn_clearance",
      "wiring_path_clearance",
    ],
  };
  
  /**
   * PROMPT GENERATION TEMPLATE
   * Use this template when helping students create design prompts
   */
  export const PROMPT_TEMPLATE = `
  Create a {SCALE} robotic arm assembly for {EDUCATIONAL_PURPOSE} with the following specifications:
  
  STRUCTURE:
  - Base: {BASE_TYPE} with {BASE_ROTATION_CAPABILITY}
  - Links: {NUMBER_OF_LINKS} arm segments ({LINK_LENGTHS})
  - Joints: {JOINT_COUNT} DOF (degrees of freedom)
  - Material: 3D printable ({MATERIAL_TYPE})
  
  REQUIRED GRIPPER (MANDATORY):
  - Type: Two-finger parallel mechanical gripper
  - Motion: Twin exposed spur gears driving synchronized mirrored finger movement
  - Finger actuation: Articulated four-bar linkage with multiple pivot joints
  - Gripper jaws: Inward curved claws suitable for cylindrical object grasping
  - Mounting: Circular wrist flange adapter
  - Jaw opening: {JAW_OPENING}mm
  
  HARDWARE COMPATIBILITY:
  - Actuation: {MOTOR_TYPE} servo motors
  - Controller: {CONTROLLER_TYPE}
  - Fasteners: Standard metric bolts ({FASTENER_SIZE})
  
  DESIGN REQUIREMENTS:
  - All parts must be FDM 3D printable (2.4mm+ walls)
  - Part segmentation for 220x220x250mm print bed
  - Mechanical tolerance: {TOLERANCE}mm clearance for moving parts
  - Assembly-ready with accessible fastener insertion
  - No decorative geometry - all features must be functional
  
  AESTHETIC:
  - Industrial mechanical CAD style
  - Visible gears, joints, and pivot pins
  - Lightweight skeleton structure
  - STEM educational appearance
  
  OUTPUT:
  Generate detailed CAD assembly with part list, print orientation recommendations, and assembly sequence.
  `;
  
  /**
   * VALIDATION CHECKLIST
   * Run this before sending prompt to generation agent
   */
  export const VALIDATION_CHECKLIST = [
    {
      rule: "Has gripper specification",
      check: (prompt: string) => /gripper|finger|claw|grasp/i.test(prompt),
    },
    {
      rule: "Mentions two-finger parallel mechanism",
      check: (prompt: string) => /two.?finger|parallel|symmetric/i.test(prompt),
    },
    {
      rule: "Includes gear synchronization",
      check: (prompt: string) => /gear|synchron|mirrored/i.test(prompt),
    },
    {
      rule: "Specifies 3D printability",
      check: (prompt: string) => /3d.?print|fdm|print|material/i.test(prompt),
    },
    {
      rule: "Mentions four-bar linkage or articulated mechanism",
      check: (prompt: string) => /four.?bar|linkage|articul|pivot/i.test(prompt),
    },
    {
      rule: "Includes wrist/mounting interface",
      check: (prompt: string) => /wrist|flange|mount|attach/i.test(prompt),
    },
    {
      rule: "Specifies number of DOF or joints",
      check: (prompt: string) => /dof|degree|joint|axis|revolute/i.test(prompt),
    },
    {
      rule: "Does NOT mention forbidden designs",
      check: (prompt: string) => {
        const forbidden = [
          "suction",
          "magnetic",
          "soft gripper",
          "three.?finger",
          "humanoid",
          "scissor",
          "sci.?fi",
          "single.?pivot",
        ];
        return !forbidden.some((term) => new RegExp(term, "i").test(prompt));
      },
    },
  ];
  
  /**
   * SCORING FUNCTION
   * Rate prompt quality (0-100)
   */
  export function scorePromptQuality(prompt: string): {
    score: number;
    passed: boolean;
    results: Array<{ rule: string; passed: boolean }>;
  } {
    const results = VALIDATION_CHECKLIST.map((item) => ({
      rule: item.rule,
      passed: item.check(prompt),
    }));
  
    const passed = results.filter((r) => r.passed).length;
    const score = Math.round((passed / results.length) * 100);
  
    return {
      score,
      passed: score >= 75, // 75% = good prompt
      results,
    };
  }