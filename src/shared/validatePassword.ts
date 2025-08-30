const checkpassword = (
  newPassword: string = '',
  previousPasswords: string[] = [],
  userId: string = '',
) => {
  try {
    if (newPassword.length < 8) {
      const message = 'New password should contain atleast 8 characters!';
      return { status: false, message };
    }

    if (previousPasswords.includes(newPassword)) {
      const message = 'New password matches one of the last 12 passwords.';
      return { status: false, message };
    }

    for (const prevPassword of previousPasswords) {
      for (let i = 0; i <= prevPassword.length - 3; i++) {
        const substring = prevPassword.substring(i, i + 3);
        if (newPassword.includes(substring)) {
          const message = `New password contains 3 adjacent characters from a previous password: ${substring}`;
          return { status: false, message };
        }
      }
    }
    for (let i = 0; i <= userId.length - 3; i++) {
      const substring = userId.substring(i, i + 3);
      if (newPassword.toLowerCase().includes(substring.toLowerCase())) {
        const message = `New password contains 3 adjacent similar characters from the user's name: ${substring}`;
        return { status: false, message };
      }
    }

    return { status: true, message: 'New password is valid.' };
  } catch (err) {
    return { status: false, message: err.message };
  }
};

export { checkpassword };
